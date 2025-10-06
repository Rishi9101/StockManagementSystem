<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

class OrderConcurrentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed categories as products depend on them
        $this->artisan('db:seed', ['--class' => \Database\Seeders\CategorySeeder::class]);
    }

    public function test_concurrent_orders_do_not_cause_negative_stock()
    {
        $product = Product::create([
            'name' => 'Test Product',
            'price' => 10.00,
            'stock_quantity' => 5,
            'category_id' => 1, // Assuming category_id 1 exists from seeder
        ]);

        $user = User::create([
            'name' => 'Test Employee',
            'email' => 'employee@example.com',
            'password' => bcrypt('password'),
            'role' => 'employee',
        ]);

        // Authenticate the user to get a token for API requests
        $response = $this->postJson('/api/login', [
            'email' => 'employee@example.com',
            'password' => 'password',
        ]);

        $token = $response->json('token');
        $this->assertNotNull($token, 'Login did not return a token.');

        $concurrentRequests = 10;
        $expectedSuccessfulOrders = $product->stock_quantity; // Only 5 orders should succeed
        $actualSuccessfulOrders = 0;
        $actualFailedOrders = 0;

        // Run multiple requests sequentially (not true concurrency, but checks oversell logic)
        for ($i = 0; $i < $concurrentRequests; $i++) {
            $orderResponse = $this->withToken($token)->postJson('/api/orders', [
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 1]
                ]
            ]);

            if ($orderResponse->status() === 201) {
                $actualSuccessfulOrders++;
            } else {
                $actualFailedOrders++;
            }
        }

        $product->refresh();

        // Assertions
        $this->assertEquals(0, $product->stock_quantity, 'Final stock quantity should be 0.');
        $this->assertEquals($expectedSuccessfulOrders, $actualSuccessfulOrders, 'Number of successful orders should equal initial stock.');
        $this->assertEquals($concurrentRequests - $expectedSuccessfulOrders, $actualFailedOrders, 'Remaining orders should fail.');
        $this->assertTrue($product->stock_quantity >= 0, 'Stock quantity should never be negative.');
    }
}
