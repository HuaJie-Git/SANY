import React, { lazy, Suspense } from 'react';
import { createHashRouter, Navigate, RouterProvider } from 'react-router-dom';
import AdminLayout from './pages/Admin/AdminLayout';
import ContentAudit from './pages/Admin/ContentAudit';
import ContentManagement from './pages/Admin/ContentManagement';
import TopicManagement from './pages/Admin/TopicManagement';
import CommentManagement from './pages/Admin/CommentManagement';
import QuickLinkSettings from './pages/Admin/QuickLinkSettings';
import RoleWorkbenchSettings from './pages/Admin/RoleWorkbenchSettings';

// 路由懒加载：降低首页运营配置模块的 chunk 体积（R-002）
const BannerManagement = lazy(() => import('./pages/Admin/BannerManagement'));

const RouteFallback = (
  <div className="p-8 text-center text-gray-400 text-[13px]">
    <div className="inline-block animate-spin w-6 h-6 border-2 border-gray-200 border-t-[#1890ff] rounded-full mb-2" />
    <div>正在加载配置模块...</div>
  </div>
);

// 路径和默认重定向保持，使用 data router 支持工作台的离开保护。
const router = createHashRouter([{
  path: '/',
  element: <AdminLayout />,
  children: [
    { index: true, element: <Navigate to="/topic" replace /> },
    { path: 'topic', element: <TopicManagement /> },
    { path: 'content', element: <ContentManagement /> },
    { path: 'audit', element: <ContentAudit /> },
    { path: 'comments', element: <CommentManagement /> },
    { path: 'banner', element: <Suspense fallback={RouteFallback}><BannerManagement /></Suspense> },
    { path: 'quick-links', element: <QuickLinkSettings /> },
    { path: 'role-workbench', element: <RoleWorkbenchSettings /> },
  ],
}]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
