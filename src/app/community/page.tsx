"use client";
import { useState, useEffect } from "react";
import { AppLayout, PageHeader } from "@/components/layout/AppLayout";
import toast from "react-hot-toast";

type Comment = {
  id: string;
  authorName: string;
  content: string;
  timestamp: string;
};

type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  content: string;
  category: string;
  timestamp: string;
  likes: number;
  comments: Comment[];
  likedBy: string[];
};

const CATEGORIES = [
  { id: "general", label: "General", color: "#3b82f6" },
  { id: "pest", label: "Pest Control", color: "#f59e0b" },
  { id: "market", label: "Market Prices", color: "#10b981" },
  { id: "weather", label: "Weather", color: "#8b5cf6" },
];

const INITIAL_MOCK_POSTS: Post[] = [
  {
    id: "p1",
    authorId: "mock1",
    authorName: "Ramesh Farmer",
    authorRole: "user",
    content: "Has anyone noticed the sudden increase in whiteflies on cotton crops this week? I tried neem oil but it's not fully effective. Any suggestions?",
    category: "pest",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    likes: 12,
    likedBy: [],
    comments: [
      { id: "c1", authorName: "Priya Devi", content: "Yes, I saw them too. Try spraying a mix of garlic extract and soap water. Worked for my field.", timestamp: new Date(Date.now() - 3600000).toISOString() }
    ]
  },
  {
    id: "p2",
    authorId: "mock2",
    authorName: "Agronomist Suresh",
    authorRole: "expert",
    content: "Market Update: Tomato prices are expected to rise next week due to the heavy rains in the northern districts. Good time to harvest if yours are mature.",
    category: "market",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    likes: 45,
    likedBy: [],
    comments: []
  },
  {
    id: "p3",
    authorId: "mock3",
    authorName: "Lakshmi NGO",
    authorRole: "user",
    content: "We are organizing a free training session on organic composting this Sunday at the village square. All are welcome!",
    category: "general",
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    likes: 30,
    likedBy: [],
    comments: []
  }
];

export default function CommunityPage() {
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("general");
  const [commentingOn, setCommentingOn] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("agroai_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const storedPosts = localStorage.getItem("agroai_community_posts");
    if (storedPosts) {
      setPosts(JSON.parse(storedPosts));
    } else {
      setPosts(INITIAL_MOCK_POSTS);
      localStorage.setItem("agroai_community_posts", JSON.stringify(INITIAL_MOCK_POSTS));
    }
  }, []);

  const handlePost = () => {
    if (!user) {
      toast.error("You must be logged in to post.");
      return;
    }
    if (!newPostContent.trim()) {
      toast.error("Post content cannot be empty.");
      return;
    }

    const post: Post = {
      id: `p_${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role || "user",
      content: newPostContent.trim(),
      category: newPostCategory,
      timestamp: new Date().toISOString(),
      likes: 0,
      likedBy: [],
      comments: []
    };

    const updated = [post, ...posts];
    setPosts(updated);
    localStorage.setItem("agroai_community_posts", JSON.stringify(updated));
    setNewPostContent("");
    toast.success("Posted to community!");
  };

  const handleLike = (postId: string) => {
    if (!user) return;
    
    const updated = posts.map(p => {
      if (p.id === postId) {
        const isLiked = p.likedBy.includes(user.id);
        return {
          ...p,
          likes: isLiked ? p.likes - 1 : p.likes + 1,
          likedBy: isLiked ? p.likedBy.filter(id => id !== user.id) : [...p.likedBy, user.id]
        };
      }
      return p;
    });

    setPosts(updated);
    localStorage.setItem("agroai_community_posts", JSON.stringify(updated));
  };

  const handleComment = (postId: string) => {
    if (!user) {
      toast.error("Please login to comment.");
      return;
    }
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `c_${Date.now()}`,
      authorName: user.name,
      content: newComment.trim(),
      timestamp: new Date().toISOString()
    };

    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, comments: [...p.comments, comment] };
      }
      return p;
    });

    setPosts(updated);
    localStorage.setItem("agroai_community_posts", JSON.stringify(updated));
    setNewComment("");
    setCommentingOn(null);
    toast.success("Comment added!");
  };

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <AppLayout>
      <PageHeader title="Farmers Community" subtitle="Share, ask, and connect" icon="👥" gradient="gradient-chat" />
      
      <div style={{ padding: "16px" }}>
        
        {/* Create Post */}
        <div className="card fade-in-up" style={{ padding: 16, marginBottom: 24, border: "1px solid rgba(139,92,246,0.2)" }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #10b981, #059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
              👤
            </div>
            <textarea
              className="input-field"
              placeholder="What's on your mind? Ask a question or share advice..."
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              style={{ minHeight: 80, resize: "none", width: "100%" }}
            />
          </div>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setNewPostCategory(cat.id)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 12,
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                    background: newPostCategory === cat.id ? `${cat.color}33` : "rgba(255,255,255,0.05)",
                    border: `1px solid ${newPostCategory === cat.id ? cat.color : "transparent"}`,
                    color: newPostCategory === cat.id ? cat.color : "#9ca3af",
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <button className="btn-primary" onClick={handlePost} style={{ padding: "8px 16px", fontSize: 13 }}>
              Post
            </button>
          </div>
        </div>

        {/* Feed */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {posts.map((post) => {
            const catInfo = CATEGORIES.find(c => c.id === post.category) || CATEGORIES[0];
            const isLiked = user ? post.likedBy.includes(user.id) : false;

            return (
              <div key={post.id} className="card fade-in-up" style={{ padding: 16 }}>
                {/* Post Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: post.authorRole === "expert" || post.authorRole === "admin" ? "linear-gradient(135deg, #8b5cf6, #7c3aed)" : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                      {post.authorRole === "expert" || post.authorRole === "admin" ? "🎓" : "🧑‍🌾"}
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4", display: "flex", alignItems: "center", gap: 6 }}>
                        {post.authorName}
                        {(post.authorRole === "expert" || post.authorRole === "admin") && <span title="Verified Expert" style={{ fontSize: 12 }}>✔️</span>}
                      </p>
                      <p style={{ fontSize: 11, color: "#6b7280" }}>{getTimeAgo(post.timestamp)}</p>
                    </div>
                  </div>
                  <span className="badge" style={{ background: `${catInfo.color}22`, color: catInfo.color, border: `1px solid ${catInfo.color}44` }}>
                    {catInfo.label}
                  </span>
                </div>

                {/* Content */}
                <p style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.6, marginBottom: 16, whiteSpace: "pre-wrap" }}>
                  {post.content}
                </p>

                {/* Action Bar */}
                <div style={{ display: "flex", gap: 16, borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 12 }}>
                  <button onClick={() => handleLike(post.id)} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: isLiked ? "#f43f5e" : "#9ca3af", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                    <span style={{ fontSize: 16 }}>{isLiked ? "❤️" : "🤍"}</span> {post.likes}
                  </button>
                  <button onClick={() => setCommentingOn(commentingOn === post.id ? null : post.id)} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                    <span style={{ fontSize: 16 }}>💬</span> {post.comments.length}
                  </button>
                </div>

                {/* Comments Section */}
                {post.comments.length > 0 && (
                  <div style={{ marginTop: 12, padding: "12px", background: "rgba(0,0,0,0.2)", borderRadius: 12 }}>
                    {post.comments.map((c, i) => (
                      <div key={c.id} style={{ marginBottom: i < post.comments.length - 1 ? 10 : 0, paddingBottom: i < post.comments.length - 1 ? 10 : 0, borderBottom: i < post.comments.length - 1 ? "1px solid rgba(255,255,255,0.02)" : "none" }}>
                        <p style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0" }}>{c.authorName} <span style={{ fontWeight: 400, color: "#6b7280", fontSize: 10, marginLeft: 4 }}>{getTimeAgo(c.timestamp)}</span></p>
                        <p style={{ fontSize: 13, color: "#9ca3af", marginTop: 2 }}>{c.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment */}
                {commentingOn === post.id && (
                  <div className="fade-in-up" style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <input 
                      autoFocus
                      className="input-field" 
                      placeholder="Write a comment..." 
                      value={newComment} 
                      onChange={e => setNewComment(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleComment(post.id)}
                      style={{ padding: "8px 12px", fontSize: 13 }}
                    />
                    <button className="btn-primary" onClick={() => handleComment(post.id)} style={{ padding: "0 16px", fontSize: 12 }}>Reply</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ height: 24 }} />
      </div>
    </AppLayout>
  );
}
