// Service Worker for PWA
const CACHE_NAME = 'nav-v1';
const RUNTIME_CACHE = 'nav-runtime';

// 需要预缓存的静态资源
const PRECACHE_URLS = [
    '/',
    '/index.css',
    '/favicon.svg',
    '/manifest.json'
];

// 安装事件 - 预缓存静态资源
self.addEventListener('install', (event) => {
    console.log('[SW] Install event');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Pre-caching static assets');
                return cache.addAll(PRECACHE_URLS);
            })
            .then(() => self.skipWaiting())
    );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', (event) => {
    console.log('[SW] Activate event');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((cacheName) => {
                        return cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE;
                    })
                    .map((cacheName) => {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch 事件 - 网络优先，失败时使用缓存
self.addEventListener('fetch', (event) => {
    // 跳过非 GET 请求
    if (event.request.method !== 'GET') {
        return;
    }

    // 跳过 chrome-extension 和其他非 http(s) 请求
    if (!event.request.url.startsWith('http')) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            // 如果有缓存，先返回缓存，同时在后台更新
            if (cachedResponse) {
                // 网络优先策略：尝试从网络获取最新内容
                const fetchPromise = fetch(event.request)
                    .then((networkResponse) => {
                        // 只缓存成功的响应
                        if (networkResponse && networkResponse.status === 200) {
                            const responseToCache = networkResponse.clone();
                            caches.open(RUNTIME_CACHE).then((cache) => {
                                cache.put(event.request, responseToCache);
                            });
                        }
                        return networkResponse;
                    })
                    .catch(() => {
                        // 网络失败，返回缓存
                        return cachedResponse;
                    });

                return fetchPromise;
            }

            // 没有缓存，从网络获取
            return fetch(event.request)
                .then((response) => {
                    // 检查是否是有效响应
                    if (!response || response.status !== 200 || response.type === 'error') {
                        return response;
                    }

                    // 克隆响应并缓存
                    const responseToCache = response.clone();
                    caches.open(RUNTIME_CACHE).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });

                    return response;
                })
                .catch((error) => {
                    console.log('[SW] Fetch failed:', error);
                    // 可以返回一个离线页面
                    return new Response('离线状态，无法访问该资源', {
                        status: 503,
                        statusText: 'Service Unavailable',
                        headers: new Headers({
                            'Content-Type': 'text/plain'
                        })
                    });
                });
        })
    );
});

// 消息事件 - 处理来自客户端的消息
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => caches.delete(cacheName))
                );
            })
        );
    }
});

// 后台同步事件（可选）
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    // 实现后台数据同步逻辑
    console.log('[SW] Background sync triggered');
}
