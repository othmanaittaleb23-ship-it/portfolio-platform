<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'category',
        'read_time',
        'summary',
        'content',
        'likes'
    ];

    // Relation : un article a plusieurs commentaires
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
}
