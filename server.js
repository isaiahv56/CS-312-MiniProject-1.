const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware + view engine
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// In-memory posts store (no DB)
let posts = [];
let nextId = 1;

// Categories (bonus)
const categories = ['Tech', 'Lifestyle', 'Education', 'News', 'Other'];

// Helper: timestamp string
function nowString() {
  return new Date().toLocaleString();
}

// Routes

// Home - list posts, optional category filter via ?category=...
app.get('/', (req, res) => {
  const filter = req.query.category || 'All';
  let shown = posts.slice().reverse(); // newest first
  if (filter && filter !== 'All') shown = shown.filter(p => p.category === filter);
  res.render('index', { title: 'My Blog', posts: shown, categories, filter });
});

// Create post (from home form)
app.post('/posts', (req, res) => {
  const { author, title, content, category } = req.body;
  const post = {
    id: nextId++,
    author: author && author.trim() ? author.trim() : 'Anonymous',
    title: title && title.trim() ? title.trim() : '(Untitled)',
    content: content || '',
    category: categories.includes(category) ? category : 'Other',
    createdAt: nowString()
  };
  posts.push(post);
  res.redirect('/');
});

// Edit post form
app.get('/posts/:id/edit', (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find(p => p.id === id);
  if (!post) return res.status(404).send('Post not found');
  res.render('edit', { title: 'Edit Post', post, categories });
});

// Update post
app.post('/posts/:id/edit', (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find(p => p.id === id);
  if (!post) return res.status(404).send('Post not found');
  const { author, title, content, category } = req.body;
  post.author = author && author.trim() ? author.trim() : post.author;
  post.title = title && title.trim() ? title.trim() : post.title;
  post.content = content;
  post.category = categories.includes(category) ? category : post.category;
  post.updatedAt = nowString();
  res.redirect('/');
});

// Delete post
app.post('/posts/:id/delete', (req, res) => {
  const id = Number(req.params.id);
  posts = posts.filter(p => p.id !== id);
  res.redirect('/');
});

// Fallback - 404
app.use((req, res) => res.status(404).send('Not found'));

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server started at http://localhost:${PORT}`);
});
