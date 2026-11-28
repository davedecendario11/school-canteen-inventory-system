<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockMovement;
use Inertia\Inertia;
use Inertia\Response;

class InventoryDashboardController extends Controller
{
    private const LOW_STOCK_THRESHOLD = 10;

    public function index(): Response
    {
        $statistics = [
            'total_products' => Product::whereNull('archived_at')
                ->count(),

            'in_stock' => Product::whereNull('archived_at')
                ->where('quantity', '>', self::LOW_STOCK_THRESHOLD)
                ->count(),

            'low_stock' => Product::whereNull('archived_at')
                ->where('quantity', '>', 0)
                ->where('quantity', '<=', self::LOW_STOCK_THRESHOLD)
                ->count(),

            'out_of_stock' => Product::whereNull('archived_at')
                ->where('quantity', 0)
                ->count(),

            'total_stock_units' => Product::whereNull('archived_at')
                ->sum('quantity'),
        ];

        $recentMovements = StockMovement::query()
            ->with([
                'product:id,name,sku,unit_of_measure',
                'user:id,name',
                'stockInReceipt',
                'stockInReceipt.supplier:id,name',
            ])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get([
                'id',
                'product_id',
                'user_id',
                'type',
                'quantity_change',
                'quantity_before',
                'quantity_after',
                'reference_type',
                'reference_id',
                'reason',
                'created_at',
            ])
            ->map(function ($movement) {
                $data = $movement->toArray();

                if ($data['type'] === 'in') {
                    $data['type'] = 'stock_in';
                }

                return $data;
            });

        return Inertia::render('Dashboard', [
            'statistics' => $statistics,
            'recentMovements' => $recentMovements,
        ]);
    }
}