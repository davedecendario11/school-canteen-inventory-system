<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;

class CashierOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'in:all,pending,completed,cancelled,voided'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:date_from'],
        ]);

        $cashierId = $request->user()->id;

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? 'all';
        $dateFrom = $validated['date_from'] ?? null;
        $dateTo = $validated['date_to'] ?? null;

        $baseQuery = Order::query()
            ->where('user_id', $cashierId);

        $stats = [
            'total_orders' => (clone $baseQuery)->count(),

            'completed_orders' => (clone $baseQuery)
                ->where('status', 'completed')
                ->count(),

            'pending_orders' => (clone $baseQuery)
                ->where('status', 'pending')
                ->count(),

            'cancelled_orders' => (clone $baseQuery)
                ->where('status', 'cancelled')
                ->count(),

            'voided_orders' => (clone $baseQuery)
                ->where('status', 'voided')
                ->count(),

            'total_sales' => (clone $baseQuery)
                ->where('status', 'completed')
                ->sum('total_amount'),
        ];

        $orders = (clone $baseQuery)
            ->with([
                'payments:id,order_id,payment_method,amount,status',
            ])
            ->withCount('items')
            ->withSum('items as total_quantity', 'quantity')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(
                    'transaction_number',
                    'like',
                    '%' . $search . '%'
                );
            })
            ->when($status !== 'all', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($dateFrom, function ($query) use ($dateFrom) {
                $query->whereDate('created_at', '>=', $dateFrom);
            })
            ->when($dateTo, function ($query) use ($dateTo) {
                $query->whereDate('created_at', '<=', $dateTo);
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Cashier/Orders/Orders', [
            'orders' => $orders,

            'stats' => $stats,

            'filters' => [
                'search' => $search,
                'status' => $status,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }

    public function show(
        Request $request,
        Order $order
    ): JsonResponse {
        abort_unless(
            (int) $order->user_id === (int) $request->user()->id,
            403,
            'You are not authorized to view this order.'
        );

        $order->load([
            'items',
            'payments',
            'user:id,name',
        ]);

        return response()->json([
            'order' => $order,
        ]);
    }
}
