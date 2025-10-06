<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        Product::create([
            'name' => 'Wireless Headphones',
            'description' => 'High-quality wireless headphones with noise cancellation',
            'price' => 99.99,
            'stock_quantity' => 50,
            'category_id' => 1,
        ]);

        Product::create([
            'name' => 'Smartphone',
            'description' => 'Latest smartphone with advanced camera features',
            'price' => 699.99,
            'stock_quantity' => 30,
            'category_id' => 1,
        ]);

        Product::create([
            'name' => 'Cotton T-Shirt',
            'description' => 'Comfortable 100% cotton t-shirt',
            'price' => 19.99,
            'stock_quantity' => 100,
            'category_id' => 2,
        ]);

        Product::create([
            'name' => 'Programming Book',
            'description' => 'Comprehensive guide to modern programming',
            'price' => 49.99,
            'stock_quantity' => 25,
            'category_id' => 3,
        ]);

        Product::create([
            'name' => 'Coffee Maker',
            'description' => 'Automatic drip coffee maker with timer',
            'price' => 79.99,
            'stock_quantity' => 15,
            'category_id' => 4,
        ]);

        Product::create([
            'name' => 'Yoga Mat',
            'description' => 'Non-slip yoga mat for exercise and meditation',
            'price' => 29.99,
            'stock_quantity' => 40,
            'category_id' => 5,
        ]);
    }
}