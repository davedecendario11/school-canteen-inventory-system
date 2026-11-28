<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'in:all,pending,completed,cancelled,voided'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? 'all';
        $dateFrom = $validated['date_from'] ?? null;
        $dateTo = $validated['date_to'] ?? null;

        if (
            $dateFrom !== null &&
            $dateTo !== null &&
            $dateFrom > $dateTo
        ) {
            throw ValidationException::withMessages([
                'date_to' => 'The ending date must not be earlier than the starting date.',
            ]);
        }

        $counts = Order::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $statusCounts = [
            'all' => (int) $counts->sum(),
            'pending' => (int) ($counts['pending'] ?? 0),
            'completed' => (int) ($counts['completed'] ?? 0),
            'cancelled' => (int) ($counts['cancelled'] ?? 0),
            'voided' => (int) ($counts['voided'] ?? 0),
        ];

        $orders = Order::query()
            ->with([
                'user:id,name',
                'payments:id,order_id,payment_method,status,paid_at',
            ])
            ->withCount('items')
            ->withSum('items as total_quantity', 'quantity')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($searchQuery) use ($search) {
                    $searchQuery
                        ->where(
                            'transaction_number',
                            'like',
                            '%' . $search . '%'
                        )
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where(
                                'name',
                                'like',
                                '%' . $search . '%'
                            );
                        });
                });
            })
            ->when($status !== 'all', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($dateFrom !== null, function ($query) use ($dateFrom) {
                $query->whereDate('created_at', '>=', $dateFrom);
            })
            ->when($dateTo !== null, function ($query) use ($dateTo) {
                $query->whereDate('created_at', '<=', $dateTo);
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(function ($order) {
                $payment = $order->payments
                    ->where('status', 'paid')
                    ->sortByDesc('id')
                    ->first()
                    ?? $order->payments
                        ->sortByDesc('id')
                        ->first();

                return [
                    'id' => $order->id,
                    'transaction_number' => $order->transaction_number,
                    'created_by' => $order->user?->name ?? 'Unknown',
                    'items_count' => (int) $order->items_count,
                    'total_quantity' => (int) ($order->total_quantity ?? 0),
                    'total_amount' => $order->total_amount,
                    'payment_method' => $payment?->payment_method,
                    'payment_status' => $payment?->status,
                    'status' => $order->status,
                    'created_at' => $order->created_at?->toIso8601String(),
                    'completed_at' => $order->completed_at?->toIso8601String(),
                ];
            });

        return Inertia::render('Operations/Orders/Index', [
            'orders' => $orders,
            'statusCounts' => $statusCounts,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load([
            'user:id,name',
            'items',
            'payments.receivedBy:id,name',
            'voidedBy:id,name',
        ]);

        $items = $order->items->map(function ($item) {
            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_name' => $item->product_name,
                'product_sku' => $item->product_sku,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'subtotal' => $item->subtotal,
            ];
        });

        $payments = $order->payments->map(function ($payment) {
            return [
                'id' => $payment->id,
                'payment_method' => $payment->payment_method,
                'amount' => $payment->amount,
                'amount_received' => $payment->amount_received,
                'change_amount' => $payment->change_amount,
                'reference_number' => $payment->reference_number,
                'status' => $payment->status,
                'received_by' => $payment->receivedBy?->name,
                'paid_at' => $payment->paid_at?->toIso8601String(),
                'notes' => $payment->notes,
            ];
        });

        return response()->json([
            'order' => [
                'id' => $order->id,
                'transaction_number' => $order->transaction_number,
                'created_by' => $order->user?->name ?? 'Unknown',
                'status' => $order->status,
                'created_at' => $order->created_at?->toIso8601String(),
                'completed_at' => $order->completed_at?->toIso8601String(),
                'items_count' => $order->items->count(),
                'total_quantity' => (int) $order->items->sum('quantity'),
                'subtotal' => $order->subtotal,
                'discount_amount' => $order->discount_amount,
                'total_amount' => $order->total_amount,
                'notes' => $order->notes,
                'void_reason' => $order->void_reason,
                'voided_at' => $order->voided_at?->toIso8601String(),
                'voided_by' => $order->voidedBy?->name,
                'items' => $items,
                'payments' => $payments,
            ],
        ]);
    }
}