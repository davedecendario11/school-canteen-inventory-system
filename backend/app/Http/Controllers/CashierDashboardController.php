<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CashierDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $cashierId = $request->user()->id;

        $today = now()->startOfDay();
        $tomorrow = $today->copy()->addDay();

        $cashierOrders = Order::query()
            ->where('user_id', $cashierId);

        $todayCompletedOrders = (clone $cashierOrders)
            ->where('status', 'completed')
            ->where('completed_at', '>=', $today)
            ->where('completed_at', '<', $tomorrow);

        $todaySales = (clone $todayCompletedOrders)
            ->sum('total_amount');

        $todayTransactions = (clone $todayCompletedOrders)
            ->count();

        $pendingOrders = (clone $cashierOrders)
            ->where('status', 'pending')
            ->count();

        $itemsSoldToday = OrderItem::query()
            ->whereIn(
                'order_id',
                (clone $todayCompletedOrders)->select('id')
            )
            ->sum('quantity');

        $recentTransactions = (clone $cashierOrders)
            ->withCount('items')
            ->latest('created_at')
            ->limit(5)
            ->get([
                'id',
                'transaction_number',
                'subtotal',
                'discount_amount',
                'total_amount',
                'status',
                'completed_at',
                'created_at',
            ]);

        return Inertia::render('Cashier/Dashboard/Index', [
            'cashier' => [
                'id' => $request->user()->id,
                'name' => $request->user()->name,
            ],

            'stats' => [
                'today_sales' => (float) $todaySales,
                'today_transactions' => $todayTransactions,
                'pending_orders' => $pendingOrders,
                'items_sold_today' => (int) $itemsSoldToday,
            ],

            'recentTransactions' => $recentTransactions,

            'currentDate' => now()->toDateString(),
        ]);
    }
}
