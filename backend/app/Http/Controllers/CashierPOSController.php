<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CashierPOSController extends Controller
{
    public function index(Request $request): Response
    {
        $products = Product::query()
            ->where('is_active', true)
            ->whereNull('archived_at')
            ->where('price', '>', 0)
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'sku',
                'category_id',
                'price',
                'quantity',
                'unit_of_measure',
                'image_path',
            ])
            ->map(function ($product) {
                $product->image_url = $product->image_path
                    ? Storage::disk('public')->url($product->image_path)
                    : null;

                return $product;
            });

        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get([
                'id',
                'name',
            ]);

        return Inertia::render('Cashier/POS/Index', [
            'products' => $products,
            'categories' => $categories,
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => [
                'required',
                'array',
                'min:1',
                'max:200',
            ],
            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                'exists:products,id',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
                'max:999999',
            ],
            'amount_received' => [
                'required',
                'numeric',
                'decimal:0,2',
                'min:0',
                'max:9999999999.99',
            ],
        ]);

        $result = DB::transaction(function () use ($request, $validated) {
            $user = $request->user();
            $userId = $user->id;

            $items = collect($validated['items'])
                ->sortBy('product_id')
                ->values();

            $products = Product::query()
                ->whereIn('id', $items->pluck('product_id'))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotalCents = 0;
            $orderItems = [];
            $receiptItems = [];

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);
                $quantity = (int) $item['quantity'];

                if (
                    !$product ||
                    !$product->is_active ||
                    $product->archived_at !== null ||
                    (float) $product->price <= 0
                ) {
                    throw ValidationException::withMessages([
                        'items' => 'One or more products are no longer available for sale.',
                    ]);
                }

                $quantityBefore = (int) round(
                    (float) $product->quantity * 1000
                );

                $quantityRequested = $quantity * 1000;

                if ($quantityBefore < $quantityRequested) {
                    throw ValidationException::withMessages([
                        'items' => "Insufficient stock for {$product->name}. Available stock: {$product->quantity}.",
                    ]);
                }

                $unitPriceCents = (int) round(
                    (float) $product->price * 100
                );

                $itemSubtotalCents = $unitPriceCents * $quantity;

                if ($itemSubtotalCents > 999999999999) {
                    throw ValidationException::withMessages([
                        'items' => "The subtotal for {$product->name} exceeds the maximum supported amount.",
                    ]);
                }

                $subtotalCents += $itemSubtotalCents;

                if ($subtotalCents > 999999999999) {
                    throw ValidationException::withMessages([
                        'items' => 'The transaction exceeds the maximum supported amount.',
                    ]);
                }

                $orderItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'unit_price' => $unitPriceCents / 100,
                    'subtotal' => $itemSubtotalCents / 100,
                    'quantity_before' => $quantityBefore / 1000,
                    'quantity_after' => (
                        $quantityBefore - $quantityRequested
                    ) / 1000,
                ];
            }

            $discountCents = 0;
            $totalCents = $subtotalCents - $discountCents;

            $amountReceivedCents = (int) round(
                (float) $validated['amount_received'] * 100
            );

            if ($amountReceivedCents < $totalCents) {
                throw ValidationException::withMessages([
                    'amount_received' => 'The cash received is insufficient.',
                ]);
            }

            $changeCents = $amountReceivedCents - $totalCents;

            $transactionNumber = 'POS-' . Str::ulid();

            $transactionTime = now();

            $order = Order::create([
                'transaction_number' => $transactionNumber,
                'user_id' => $userId,
                'subtotal' => $subtotalCents / 100,
                'discount_amount' => $discountCents / 100,
                'total_amount' => $totalCents / 100,
                'status' => 'completed',
                'completed_at' => $transactionTime,
                'notes' => null,
            ]);

            foreach ($orderItems as $item) {
                $product = $item['product'];

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'subtotal' => $item['subtotal'],
                ]);

                $receiptItems[] = [
                    'id' => $orderItem->id,
                    'product_id' => $orderItem->product_id,
                    'product_name' => $orderItem->product_name,
                    'product_sku' => $orderItem->product_sku,
                    'quantity' => (int) $orderItem->quantity,
                    'unit_price' => (float) $orderItem->unit_price,
                    'subtotal' => (float) $orderItem->subtotal,
                ];

                $product->quantity = $item['quantity_after'];
                $product->save();

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $userId,
                    'type' => 'sale',
                    'quantity_change' => -$item['quantity'],
                    'quantity_before' => $item['quantity_before'],
                    'quantity_after' => $item['quantity_after'],
                    'reference_type' => 'order',
                    'reference_id' => $order->id,
                    'reason' => 'POS Sale - ' . $transactionNumber,
                ]);
            }

            $payment = Payment::create([
                'order_id' => $order->id,
                'received_by' => $userId,
                'payment_method' => 'cash',
                'amount' => $totalCents / 100,
                'amount_received' => $amountReceivedCents / 100,
                'change_amount' => $changeCents / 100,
                'reference_number' => null,
                'status' => 'paid',
                'paid_at' => $transactionTime,
                'notes' => null,
            ]);

            return [
                'order_id' => $order->id,
                'transaction_number' => $order->transaction_number,
                'cashier_name' => $user->name,
                'completed_at' => $transactionTime->toIso8601String(),
                'payment_method' => $payment->payment_method,
                'payment_status' => $payment->status,
                'items' => $receiptItems,
                'items_count' => array_sum(
                    array_column($receiptItems, 'quantity')
                ),
                'subtotal' => (float) $order->subtotal,
                'discount_amount' => (float) $order->discount_amount,
                'total_amount' => (float) $order->total_amount,
                'amount_received' => (float) $payment->amount_received,
                'change_amount' => (float) $payment->change_amount,
                'status' => $order->status,
            ];
        }, 3);

        return response()->json([
            'message' => 'Sale completed successfully.',
            'order' => $result,
        ], 201);
    }
}