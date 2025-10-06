<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    /**
     * List orders (for authenticated user / admin depending on use)
     */
    public function index(Request $request): JsonResponse
    {
        // Return all orders with items & product data.
        $orders = Order::with('items.product')->get();
        return response()->json($orders);
    }

    /**
     * Store new order with concurrency-safe stock decrement.
     *
     * Expected payload:
     * {
     *   "items": [
     *     { "product_id": 1, "quantity": 2 },
     *     ...
     *   ]
     * }
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|distinct',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $items = $validated['items'];

        try {
            $order = DB::transaction(function () use ($items) {
                $totalAmount = 0.0;
                $order = Order::create(['total_amount' => 0.00]); // placeholder, update later

                foreach ($items as $item) {
                    // Lock the product row for update to avoid race conditions
                    $product = Product::where('id', $item['product_id'])->lockForUpdate()->first();

                    if (!$product) {
                        throw ValidationException::withMessages([
                            'product_id' => ["Product with id {$item['product_id']} not found."]
                        ]);
                    }

                    $qty = (int) $item['quantity'];

                    if ($product->stock_quantity < $qty) {
                        // not enough stock => rollback
                        throw ValidationException::withMessages([
                            'stock' => ["Insufficient stock for product '{$product->name}' (id: {$product->id})."]
                        ]);
                    }

                    // Decrement stock and save
                    $product->stock_quantity = $product->stock_quantity - $qty;
                    $product->save();

                    // Create order item
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'quantity' => $qty,
                        'unit_price' => $product->price,
                    ]);

                    $totalAmount += (float) $product->price * $qty;
                }

                // Update order total
                $order->total_amount = number_format($totalAmount, 2, '.', '');
                $order->save();

                return $order->load('items.product');
            }, 5); // retry attempts on deadlock

            return response()->json(['order' => $order], 201);
        } catch (ValidationException $ve) {
            return response()->json(['message' => $ve->errors() ?? $ve->getMessage()], 409);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Failed to create order: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Show single order
     */
    public function show($id): JsonResponse
    {
        $order = Order::with('items.product')->findOrFail($id);
        return response()->json(['order' => $order]);
    }
}
