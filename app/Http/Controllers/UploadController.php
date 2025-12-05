<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class UploadController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Uploads/Create');
    }
}
