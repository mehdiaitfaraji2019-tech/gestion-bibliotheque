<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LivreResource;
use App\Services\LivreService;
use Illuminate\Http\JsonResponse;

class LivreController extends Controller
{
    public function __construct(
        private LivreService $livreService
    ) {}

    public function index(): JsonResponse
    {
        $livres = $this->livreService->getAll();

        return LivreResource::collection($livres)->response();
    }

    public function show(int $id): JsonResponse
    {
        $livre = $this->livreService->getById($id);

        return (new LivreResource($livre))->response();
    }
}