<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PostController extends Controller
{
    /**
     * GET /api/posts
     * List posts with pagination, optional search and category filter.
     *
     * Query params:
     *   - search   (string)  : search in title, content, author
     *   - category (string)  : filter by category (partial match)
     *   - per_page (int)     : items per page (default 15, max 100)
     *   - page     (int)     : page number (default 1)
     */
    public function index(Request $request): JsonResponse
    {
        $query = Post::with('images')
                     ->orderBy('created_at', 'desc');

        if ($search = $request->query('search')) {
            $query->search($search);
        }

        if ($category = $request->query('category')) {
            $query->ofCategory($category);
        }

        $perPage = min((int) $request->query('per_page', 15), 100);
        $paginated = $query->paginate($perPage);

        return response()->json($paginated);
    }

    /**
     * GET /api/posts/{id}
     * Return a single post with its images.
     */
    public function show(int $id): JsonResponse
    {
        $post = Post::with('images')->find($id);

        if (! $post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        return response()->json($post);
    }

    /**
     * GET /api/categories
     * Return distinct categories with post counts.
     */
    public function categories(): JsonResponse
    {
        $categories = Post::select('category')
            ->selectRaw('COUNT(*) as count')
            ->groupBy('category')
            ->orderBy('count', 'desc')
            ->get()
            ->map(fn($row) => [
                'name'  => $row->category,
                'count' => $row->count,
            ]);

        return response()->json($categories);
    }

    /**
     * GET /api/posts/search
     * Explicit search endpoint (alias for index with required search param).
     */
    public function search(Request $request): JsonResponse
    {
        $request->validate(['q' => 'required|string|min:2']);
        $term = $request->query('q');

        $perPage = min((int) $request->query('per_page', 15), 100);

        $results = Post::with('images')
            ->search($term)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return response()->json($results);
    }
}
