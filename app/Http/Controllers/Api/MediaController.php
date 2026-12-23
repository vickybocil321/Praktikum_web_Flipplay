<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Throwable;

class MediaController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $keyword = $request->query('search', $request->query('title'));

        $media = Media::query()
            ->when($keyword, function ($query, $keyword) {
                $query->where('title', 'like', "%{$keyword}%");
            })
            ->latest('id')
            ->get();

        return MediaResource::collection($media);
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->safe()->except('thumbnail');
        $storedPath = null;

        if ($request->hasFile('thumbnail')) {
            $storedPath = $request->file('thumbnail')->store('media', 'public');
            $data['thumbnail_path'] = $storedPath;
        }

        try {
            $media = Media::create($data);
        } catch (Throwable $exception) {
            if ($storedPath) {
                Storage::disk('public')->delete($storedPath);
            }

            throw $exception;
        }

        return (new MediaResource($media))
            ->additional(['message' => 'Media berhasil ditambahkan.'])
            ->response()
            ->setStatusCode(201);
    }

    public function show(Media $media): MediaResource
    {
        $media->load('viewers');

        return new MediaResource($media);
    }

    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $data = $request->safe()->except('thumbnail');
        $oldPath = $media->thumbnail_path;
        $newPath = null;

        if ($request->hasFile('thumbnail')) {
            $newPath = $request->file('thumbnail')->store('media', 'public');
            $data['thumbnail_path'] = $newPath;
        }

        try {
            $media->update($data);
        } catch (Throwable $exception) {
            if ($newPath) {
                Storage::disk('public')->delete($newPath);
            }

            throw $exception;
        }

        if ($newPath && $oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return (new MediaResource($media))
            ->additional(['message' => 'Media berhasil diperbarui.']);
    }

    public function destroy(Media $media): JsonResponse
    {
        $thumbnailPath = $media->thumbnail_path;
        $media->delete();

        if ($thumbnailPath) {
            Storage::disk('public')->delete($thumbnailPath);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus.',
        ], 200);
    }
}
