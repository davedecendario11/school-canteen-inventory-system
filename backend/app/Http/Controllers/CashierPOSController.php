<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
}