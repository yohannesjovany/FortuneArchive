<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Post extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'author',
        'content',
        'category',
        'source_file',
    ];

    /**
     * Relationship: a post can have many images.
     */
    public function images(): HasMany
    {
        return $this->hasMany(PostImage::class);
    }

    /**
     * Scope: filter by category (case-insensitive partial match).
     */
    public function scopeOfCategory($query, string $category)
    {
        return $query->where('category', 'like', '%' . $category . '%');
    }

    /**
     * Scope: full-text search on title, content, and author.
     */
    public function scopeSearch($query, string $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('title', 'like', '%' . $term . '%')
              ->orWhere('content', 'like', '%' . $term . '%')
              ->orWhere('author', 'like', '%' . $term . '%');
        });
    }
}
