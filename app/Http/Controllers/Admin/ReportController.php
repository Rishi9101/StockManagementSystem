<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function dailySales(Request $request): JsonResponse
    {
        $date = $request->query('date', now()->format('Y-m-d'));

        $orders = Order::with('items.product')
            ->whereDate('created_at', $date)
            ->get();

        $totalSales = $orders->sum('total_amount');
        $totalOrders = $orders->count();

        return response()->json([
            'date' => $date,
            'total_sales' => $totalSales,
            'total_orders' => $totalOrders,
            'orders' => $orders
        ]);
    }

    public function salesByDateRange(Request $request): JsonResponse
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date'
        ]);

        $orders = Order::with('items.product')
            ->whereBetween('created_at', [
                $request->start_date . ' 00:00:00',
                $request->end_date . ' 23:59:59'
            ])
            ->get();

        $totalSales = $orders->sum('total_amount');
        $totalOrders = $orders->count();

        return response()->json([
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'total_sales' => $totalSales,
            'total_orders' => $totalOrders,
            'orders' => $orders
        ]);
    }

    public function stockLevels(): JsonResponse
    {
        $products = Product::with('category')
            ->orderBy('stock_quantity', 'asc')
            ->get();

        $lowStockProducts = $products->filter(function ($product) {
            return $product->stock_quantity < 10;
        });

        return response()->json([
            'products' => $products,
            'low_stock_count' => $lowStockProducts->count(),
            'low_stock_products' => $lowStockProducts
        ]);
    }
}