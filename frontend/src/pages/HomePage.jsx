import { useState, useRef, useCallback, useEffect } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import {
  PlusIcon,
  SearchIcon,
  ExternalLinkIcon,
  PencilIcon,
  Trash2Icon,
  XIcon,
  TagIcon,
  BookmarkIcon,
  LoaderIcon,
} from "lucide-react";
import { getBookmarks, createBookmark, updateBookmark, deleteBookmark } from "../lib/api";
import { bookmarkSchema } from "../lib/validationSchemas";

const BOOKMARKS_PER_PAGE = 10;

const HomePage = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [deletingBookmark, setDeletingBookmark] = useState(null);

  // --- Infinite query for bookmarks ---
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["bookmarks", activeTag],
    queryFn: ({ pageParam = 1 }) =>
      getBookmarks({ tag: activeTag || undefined, page: pageParam, limit: BOOKMARKS_PER_PAGE }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
  });

  // Flatten all pages into a single bookmark list
  const allBookmarks = data?.pages?.flatMap((page) => page.data) || [];
  const totalCount = data?.pages?.[0]?.totalCount || 0;

  // --- Intersection Observer for infinite scroll ---
  const observerRef = useRef(null);
  const lastBookmarkRef = useCallback(
    (node) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, fetchNextPage, hasNextPage]
  );

  // Cleanup observer on unmount
  useEffect(() => {
    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, []);

  // --- Mutations ---
  const createMutation = useMutation({
    mutationFn: createBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark created!");
      setShowAddModal(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create bookmark");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark updated!");
      setEditingBookmark(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update bookmark");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark deleted!");
      setDeletingBookmark(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete bookmark");
    },
  });

  // --- Client-side search filter (on loaded data) ---
  const filteredBookmarks = allBookmarks.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q)
    );
  });

  // --- Tag filter ---
  const handleTagClick = (tag) => {
    setActiveTag(tag === activeTag ? "" : tag);
  };

  const clearFilter = () => {
    setActiveTag("");
  };

  // --- Helpers ---
  const parseTags = (tagsStr) => {
    if (!tagsStr || !tagsStr.trim()) return [];
    return tagsStr
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0)
      .slice(0, 5);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Bookmarks</h1>
          <p className="text-sm text-base-content/60">
            {totalCount} bookmark{totalCount !== 1 ? "s" : ""} saved
          </p>
        </div>
        <button
          className="btn btn-primary gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <PlusIcon className="size-4" />
          Add Bookmark
        </button>
      </div>

      {/* Search + Active Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-base-content/40" />
          <input
            type="text"
            placeholder="Search by title or URL..."
            className="input input-bordered w-full pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {activeTag && (
          <div className="flex items-center gap-2">
            <span className="badge badge-primary badge-lg gap-2">
              <TagIcon className="size-3" />
              {activeTag}
              <button onClick={clearFilter} className="hover:text-primary-content">
                <XIcon className="size-3" />
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Bookmark List */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <LoaderIcon className="animate-spin size-8 text-primary" />
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="text-center py-20">
          <BookmarkIcon className="size-16 text-base-content/20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-base-content/50">
            {searchQuery || activeTag ? "No bookmarks match your search" : "No bookmarks yet"}
          </h3>
          <p className="text-sm text-base-content/40 mt-1">
            {searchQuery || activeTag
              ? "Try adjusting your search or filter"
              : "Click \"Add Bookmark\" to save your first link"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBookmarks.map((bookmark, index) => {
            const isLast = index === filteredBookmarks.length - 1;
            return (
              <div
                key={bookmark._id}
                ref={isLast ? lastBookmarkRef : null}
                className="card bg-base-200 border border-base-300 hover:border-primary/30 transition-colors"
              >
                <div className="card-body p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate">
                        {bookmark.title}
                      </h3>
                      <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm flex items-center gap-1 mt-1 truncate"
                      >
                        <ExternalLinkIcon className="size-3 flex-shrink-0" />
                        <span className="truncate">{bookmark.url}</span>
                      </a>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        className="btn btn-ghost btn-sm btn-square"
                        onClick={() => setEditingBookmark(bookmark)}
                        title="Edit"
                      >
                        <PencilIcon className="size-4" />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm btn-square text-error"
                        onClick={() => setDeletingBookmark(bookmark)}
                        title="Delete"
                      >
                        <Trash2Icon className="size-4" />
                      </button>
                    </div>
                  </div>

                  {bookmark.description && (
                    <p className="text-sm text-base-content/60 mt-2 line-clamp-2">
                      {bookmark.description}
                    </p>
                  )}

                  {bookmark.tags && bookmark.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {bookmark.tags.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => handleTagClick(tag)}
                          className={`badge badge-sm cursor-pointer hover:badge-primary transition-colors ${
                            activeTag === tag ? "badge-primary" : "badge-outline"
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="text-xs text-base-content/40 mt-2">
                    {new Date(bookmark.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Infinite scroll loader */}
          {isFetchingNextPage && (
            <div className="flex justify-center py-4">
              <LoaderIcon className="animate-spin size-6 text-primary" />
            </div>
          )}

          {/* End of list message */}
          {!hasNextPage && allBookmarks.length > BOOKMARKS_PER_PAGE && (
            <p className="text-center text-sm text-base-content/40 py-4">
              You&apos;ve reached the end
            </p>
          )}
        </div>
      )}

      {/* Add Bookmark Modal */}
      {showAddModal && (
        <BookmarkModal
          title="Add Bookmark"
          onClose={() => setShowAddModal(false)}
          onSubmit={(data) => {
            const tags = parseTags(data.tags);
            createMutation.mutate({
              url: data.url,
              title: data.title,
              description: data.description || undefined,
              tags: tags.length > 0 ? tags : undefined,
            });
          }}
          isPending={createMutation.isPending}
        />
      )}

      {/* Edit Bookmark Modal */}
      {editingBookmark && (
        <BookmarkModal
          title="Edit Bookmark"
          defaultValues={{
            url: editingBookmark.url,
            title: editingBookmark.title,
            description: editingBookmark.description || "",
            tags: editingBookmark.tags?.join(", ") || "",
          }}
          onClose={() => setEditingBookmark(null)}
          onSubmit={(data) => {
            const tags = parseTags(data.tags);
            updateMutation.mutate({
              id: editingBookmark._id,
              url: data.url,
              title: data.title,
              description: data.description || undefined,
              tags: tags.length > 0 ? tags : undefined,
            });
          }}
          isPending={updateMutation.isPending}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingBookmark && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Delete Bookmark</h3>
            <p className="py-4 text-base-content/70">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-base-content">
                &quot;{deletingBookmark.title}&quot;
              </span>
              ? This action cannot be undone.
            </p>
            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => setDeletingBookmark(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-error"
                onClick={() => deleteMutation.mutate(deletingBookmark._id)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => setDeletingBookmark(null)}
          ></div>
        </div>
      )}
    </div>
  );
};

// --- Bookmark Form Modal (Add / Edit) ---
const BookmarkModal = ({ title, defaultValues, onClose, onSubmit, isPending }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookmarkSchema),
    defaultValues: defaultValues || {
      url: "",
      title: "",
      description: "",
      tags: "",
    },
  });

  return (
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">{title}</h3>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* URL */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  URL <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="text"
                placeholder="https://example.com"
                className={`input input-bordered w-full ${errors.url ? "input-error" : ""}`}
                {...register("url")}
              />
              {errors.url && (
                <span className="text-error text-xs mt-1">{errors.url.message}</span>
              )}
            </div>

            {/* Title */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  Title <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="text"
                placeholder="My Favorite Website"
                className={`input input-bordered w-full ${errors.title ? "input-error" : ""}`}
                {...register("title")}
              />
              {errors.title && (
                <span className="text-error text-xs mt-1">{errors.title.message}</span>
              )}
            </div>

            {/* Description */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                placeholder="A short description of this bookmark..."
                className={`textarea textarea-bordered w-full ${errors.description ? "textarea-error" : ""}`}
                rows={3}
                {...register("description")}
              />
              {errors.description && (
                <span className="text-error text-xs mt-1">{errors.description.message}</span>
              )}
            </div>

            {/* Tags */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Tags</span>
                <span className="label-text-alt text-base-content/50">
                  Comma-separated, max 5
                </span>
              </label>
              <input
                type="text"
                placeholder="react, frontend, javascript"
                className="input input-bordered w-full"
                {...register("tags")}
              />
            </div>
          </div>

          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isPending}>
              {isPending ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop" onClick={onClose}></div>
    </div>
  );
};

export default HomePage;
