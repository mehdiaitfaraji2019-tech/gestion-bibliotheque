<?php

namespace App\Services;

use App\Models\Livre;
use Illuminate\Database\Eloquent\Collection;
use App\DTOs\Livre\CreateLivreDTO;

class LivreService
{
    public function getAll(): Collection
    {
        return Livre::all();
    }

    public function getById(int $id): Livre
    {
        return Livre::findOrFail($id);
    }
        public function create(CreateLivreDTO $dto): Livre
    {
        return Livre::create($dto->toArray());
    }
}