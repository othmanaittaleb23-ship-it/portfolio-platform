<?php

namespace App\Http\Controllers;

use App\Models\Article;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    public function index()
    {
        return Article::withCount('comments')->orderBy('created_at', 'desc')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'read_time' => 'nullable|string|max:50',
            'summary' => 'required|string',
            'content' => 'required|string',
        ]);

        $article = Article::create($validated);
        return response()->json($article, 201);
    }

    public function show(Article $article)
    {
        return $article->load('comments');
    }

    public function update(Request $request, Article $article)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'category' => 'sometimes|string|max:100',
            'read_time' => 'nullable|string|max:50',
            'summary' => 'sometimes|string',
            'content' => 'sometimes|string',
        ]);

        $article->update($validated);
        return response()->json($article);
    }

    public function destroy(Article $article)
    {
        $article->delete();
        return response()->json(null, 204);
    }

    public function like(Article $article, Request $request)
    {
        $ip = $request->ip();
        $existingLike = $article->likes()->where('ip_address', $ip)->first();

        if ($existingLike) {
            $existingLike->delete();
            $article->decrement('likes');
            return response()->json(['message' => 'Like retiré', 'likes' => $article->likes]);
        } else {
            $article->likes()->create(['ip_address' => $ip]);
            $article->increment('likes');
            return response()->json(['message' => 'Article liké', 'likes' => $article->likes]);
        }
    }
}
