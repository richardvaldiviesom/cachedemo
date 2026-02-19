# Next.js Caching Demo

A comprehensive demonstration of different caching strategies and implementations in Next.js, from learning basics to production-ready solutions.

## 📚 Project Overview

This project contains **three branches**, each demonstrating a different approach to caching in Next.js:

| Branch | Technology | Purpose | Production Ready |
|--------|-----------|---------|------------------|
| **main** | `useRef` (manual) | Learning & Development | ❌ No |
| **usereactquery** | React Query (TanStack) | Client-side caching | ✅ Yes |
| **servercaching** | `use cache` (Next.js 16+) | Server-side caching | ✅ Yes |

---

## 🌿 Branch: `main` (Current)

> **Purpose**: Minimalist manual caching implementation for **learning and development** environments only.

### What It Is

This branch uses **React's `useRef`** hook to manually implement caching logic. It's intentionally simple and minimal to help understand how caching works under the hood.

### Features

- ✅ Manual cache implementation with `useRef`
- ✅ Manual timestamp tracking
- ✅ Manual cache expiry logic
- ✅ No external dependencies
- ✅ Visual indicators for cached vs fresh data
- ✅ Multiple caching strategies

### When to Use

- 📖 **Learning**: Understanding caching concepts
- 🔬 **Development**: Quick prototyping and testing
- 🎓 **Education**: Teaching how caching works

### When NOT to Use

- ❌ Production applications
- ❌ Complex caching requirements
- ❌ Team projects (lacks robustness)
- ❌ Performance-critical apps

### Getting Started

```bash
# Already on main branch
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🌿 Branch: `usereactquery`

> **Purpose**: Production-ready **client-side caching** with React Query (TanStack Query).

### What It Is

Uses **React Query**, the industry-standard client-side caching library. Perfect for user-specific data and interactive applications.

### Features

- ✅ **React Query (TanStack Query)** - Battle-tested caching library
- ✅ **Automatic cache management** - No manual logic needed
- ✅ **Live countdown timer** - Shows cache expiry countdown
- ✅ **Previous/current data tracking** - Visual change indicators
- ✅ **Professional architecture** - Clean, modular code (60-line main page)
- ✅ **API call counter** - Track actual API requests
- ✅ **Production-ready** - Used by thousands of companies

### Cache Location

**Client-side (browser memory)** - Each user has their own cache

### When to Use

✅ **User-specific data** (dashboards, user profiles, preferences)  
✅ **Interactive SPAs** (single-page applications)  
✅ **Real-time updates** (automatic background refetching)  
✅ **Client-side state** (shopping carts, form data)  
✅ **Complex UI** (optimistic updates, mutations)

### Getting Started

```bash
git checkout usereactquery
npm install  # Installs @tanstack/react-query
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Key Benefits

| Feature | Description |
|---------|-------------|
| **Automatic** | Background refetching, retry logic, stale tracking |
| **Developer Experience** | Simple hooks, great DevTools |
| **Performance** | Deduplication, parallel queries, prefetching |
| **Reliable** | Battle-tested in production by major companies |

📖 **Full documentation**: `README-REACT-QUERY.md`

---

## 🌿 Branch: `servercaching`

> **Purpose**: Production-ready **server-side caching** with Next.js 16+ Cache Components.

### What It Is

Uses Next.js 16's modern **`use cache`** directive for server-side caching. Perfect for public data that's shared across all users.

### Features

- ✅ **`use cache` directive** - Modern Next.js 16+ API
- ✅ **Server-side cache** - Persistent, shared across all users
- ✅ **Cache Components** - Production-ready caching system
- ✅ **Server Actions** - Fetch data from server with caching
- ✅ **Cache Tags** - Granular cache invalidation with `cacheTag()`
- ✅ **Cache Life** - Flexible duration control with `cacheLife()`
- ✅ **Live countdown timer** - Shows cache expiry countdown
- ✅ **Serverless compatible** - Works on Vercel, AWS Lambda, etc.
- ✅ **Persistent cache** - Survives server restarts

### Cache Location

**Server-side (persistent storage)** - All users share the same cache

### When to Use

✅ **Public data** (blogs, product catalogs, documentation)  
✅ **Shared content** (same data for all users)  
✅ **SEO-important pages** (server-rendered content)  
✅ **High-traffic sites** (reduces API calls significantly)  
✅ **Static/semi-static content** (doesn't change frequently)

### Requirements

- **Next.js**: 16.1.6 or later
- **React**: 19+
- **Node.js**: 18+

### Getting Started

```bash
git checkout servercaching
npm install  # Installs Next.js 16.1.6
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Key Benefits

| Feature | Description |
|---------|-------------|
| **Performance** | Server-close-to-data, shared cache, faster responses |
| **Scalability** | One cache for millions of users |
| **Persistence** | Cache survives restarts and deployments |
| **Serverless** | Works perfectly on serverless platforms |
| **Modern API** | Clean `use cache` directive (like `use client`, `use server`) |

📖 **Full documentation**: `README-SERVER-CACHING.md`

---

## 🆚 Which Branch Should I Use?

### For Learning
👉 **main** - Understand caching fundamentals with manual implementation

### For Production

| Use Case | Branch | Why |
|----------|--------|-----|
| **User dashboards** | usereactquery | Per-user cache, real-time updates |
| **Shopping carts** | usereactquery | Client-side state, optimistic updates |
| **Blog posts** | servercaching | Shared cache, better SEO, faster |
| **Product catalog** | servercaching | Public data, high traffic |
| **Documentation** | servercaching | Static content, shared across users |
| **User preferences** | usereactquery | User-specific, needs interactivity |
| **Public API** | servercaching | Shared data, reduces server load |

### Quick Decision Guide

**Ask yourself**: "Is this data user-specific or public?"

- **User-specific** (different per user) → `usereactquery`
- **Public** (same for all users) → `servercaching`

---

## 📊 Detailed Comparison

### Client-Side Caching (usereactquery)

```typescript
// React Query manages cache in browser
const { data } = useQuery({
  queryKey: ['data'],
  queryFn: fetchData,
  staleTime: 10000, // 10 seconds
});
```

**Pros:**
- ✅ Perfect for user-specific data
- ✅ Automatic background refetching
- ✅ Great developer experience
- ✅ Optimistic updates
- ✅ Works without server changes

**Cons:**
- ❌ Cache cleared on page refresh
- ❌ Each user has separate cache
- ❌ Larger client bundle size

### Server-Side Caching (servercaching)

```typescript
// Next.js caches on server
async function getData() {
  'use cache';
  cacheTag('data');
  cacheLife({ revalidate: 10 });
  return await fetchData();
}
```

**Pros:**
- ✅ Perfect for public data
- ✅ Cache shared across all users
- ✅ Persistent (survives restarts)
- ✅ Better SEO
- ✅ Reduces API calls significantly
- ✅ Works in serverless

**Cons:**
- ❌ Requires Next.js 16+
- ❌ Not ideal for user-specific data
- ❌ Manual invalidation needed

---

## 🚀 Getting Started

### Main Branch (Current)
```bash
npm install
npm run dev
```

### React Query Branch
```bash
git checkout usereactquery
npm install
npm run dev
```

### Server Caching Branch
```bash
git checkout servercaching
npm install  # Requires Next.js 16.1.6
npm run dev
```

---

## 📖 Additional Documentation

- **React Query Implementation**: `README-REACT-QUERY.md`
- **Server Caching Implementation**: `README-SERVER-CACHING.md`
- **Detailed Comparison**: `COMPARISON.md`

---

## 💡 Key Takeaways

1. **main branch** - Learn caching basics with `useRef` (dev/learning only)
2. **usereactquery** - Production-ready client-side caching with React Query
3. **servercaching** - Production-ready server-side caching with Next.js 16+

Choose the approach that best fits your use case:
- **User-specific data** → React Query
- **Public shared data** → Server Caching
- **Just learning** → Main branch

Each implementation demonstrates the same caching strategies (no-cache, force-cache, revalidate 10s/30s) but with different underlying technologies and trade-offs.

Happy caching! 🎉
