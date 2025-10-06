<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Barryvdh\DomPDF\Facade\Pdf;

class InvoiceController extends Controller
{
    public function generate($orderId)
    {
        $order = Order::with('items.product')->findOrFail($orderId);

        $pdf = Pdf::loadView('pdf.invoice', [
            'order' => $order,
            'date' => now()->format('F j, Y'),
            'invoiceNumber' => 'INV-' . str_pad($order->id, 6, '0', STR_PAD_LEFT)
        ]);

        $filename = 'invoice-' . $order->id . '.pdf';
        
        return $pdf->download($filename);
    }

    public function show($orderId)
    {
        $order = Order::with('items.product')->findOrFail($orderId);

        return response()->json([
            'order' => $order,
            'invoiceNumber' => 'INV-' . str_pad($order->id, 6, '0', STR_PAD_LEFT),
            'date' => now()->format('F j, Y')
        ]);
    }
}