import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const menuItems = [
  { key: 'circle', label: '社区管理', children: ['话题管理', '内容管理', '内容审核', '评论管理'] },
  { key: 'home', label: '首页运营', children: ['广告管理'] },
  { key: 'config', label: '配置管理', children: ['PC 快速链接', '角色工作台'] },
];

const tabs = [
  { key: 'topic', label: '话题管理' },
  { key: 'content', label: '内容管理' },
  { key: 'audit', label: '内容审核' },
  { key: 'comments', label: '评论管理' },
  { key: 'banner', label: '广告管理' },
  { key: 'quick-links', label: 'PC 快速链接' },
  { key: 'role-workbench', label: '角色工作台' },
];

const routes = {
  话题管理: 'topic',
  内容管理: 'content',
  内容审核: 'audit',
  评论管理: 'comments',
  广告管理: 'banner',
  轮播广告: 'banner',
  'PC 快速链接': 'quick-links',
  角色工作台: 'role-workbench',
};

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [activeMenu, setActiveMenu] = useState('circle');
  const [homeMenuOpen, setHomeMenuOpen] = useState(() =>
    ['/banner'].includes(location.pathname)
  );
  const [activeSubMenu, setActiveSubMenu] = useState('话题管理');
  const [activeTab, setActiveTab] = useState('topic');

  useEffect(() => {
    const route = tabs.find((tab) => location.pathname === `/${tab.key}`);
    if (!route) return;
    setActiveTab(route.key);
    setActiveSubMenu(route.label);
    if (['banner'].includes(route.key)) {
      setActiveMenu('home');
      setHomeMenuOpen(true);
    } else if (route.key === 'quick-links' || route.key === 'role-workbench') {
      setActiveMenu('config');
    } else {
      setActiveMenu('circle');
    }
  }, [location.pathname]);

  const handleMenuClick = (key, sub) => {
    setActiveMenu(key);
    if (sub) {
      setActiveSubMenu(sub);
      const route = routes[sub];
      if (route) navigate(`/${route}`);
    }
  };

  const handleTabClick = (key) => {
    navigate(`/${key}`);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* 顶部导航栏 */}
      <header className="h-12 bg-[#001529] flex items-center justify-between gap-3 px-4 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-white font-semibold text-[15px] whitespace-nowrap">MySANY管理平台</span>
          <button
            type="button"
            aria-label={sidebarOpen ? '收起菜单' : '展开菜单'}
            className="text-white/60 hover:text-white ml-2 shrink-0"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
        </div>
        <div className="flex items-center gap-4 text-white/80 text-[13px] shrink-0">
          <span className="hidden md:inline">新加坡站点 ▾</span>
          <span className="hidden md:inline text-white/30">|</span>
          <span className="hidden md:inline">三一集团 ▾</span>
          <span className="hidden md:inline text-white/30">|</span>
          <span className="hidden md:inline">简体中文 ▾</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/60">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center text-white text-[12px] font-medium">张</div>
            <span className="hidden md:inline text-white">张华杰_产品 ▾</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-w-0 overflow-hidden">
        {/* 左侧菜单 */}
        {sidebarOpen && (
          <aside className="w-[200px] bg-[#001529] flex-shrink-0 overflow-y-auto max-md:absolute max-md:top-12 max-md:bottom-0 max-md:left-0 max-md:z-30">
            <div className="p-3">
              <div className="flex items-center gap-2 bg-white/10 rounded px-3 py-1.5 mb-3">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="opacity-50">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
                <span className="text-white/50 text-[12px]">菜单搜索</span>
              </div>
            </div>
            <nav className="px-1" aria-label="后台主导航">
              {menuItems.map((item) => {
                const isHomeGroup = item.key === 'home';
                if (isHomeGroup) {
                  const isHomeActive = activeMenu === item.key;
                  return (
                    <div key={item.key}>
                      <button
                        type="button"
                        aria-expanded={homeMenuOpen}
                        className={`w-full flex items-center justify-between px-4 h-9 text-left cursor-pointer text-[13px] transition-[background-color,color] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#40a9ff] focus-visible:-outline-offset-2 ${
                          isHomeActive
                            ? 'bg-white/10 text-white font-medium'
                            : 'text-white/75 hover:bg-white/5 hover:text-white'
                        }`}
                        onClick={() => setHomeMenuOpen((prev) => !prev)}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="shrink-0 opacity-80"
                            aria-hidden="true"
                          >
                            <rect x="3" y="4" width="18" height="14" rx="2" />
                            <path d="M7 9h10M7 13h6" />
                          </svg>
                          <span className="truncate">{item.label}</span>
                        </span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className={`opacity-60 shrink-0 transition-transform duration-150 ${homeMenuOpen ? 'rotate-90' : ''}`}
                          aria-hidden="true"
                        >
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </button>
                      {homeMenuOpen && (
                        <div className="bg-[#000c17] py-1 space-y-1" role="group" aria-label="首页运营子菜单">
                          {item.children.map((sub) => {
                            const isSubActive = activeSubMenu === sub;
                            return (
                              <button
                                key={sub}
                                type="button"
                                aria-current={isSubActive ? 'page' : undefined}
                                className={`w-full text-left px-8 h-8 flex items-center cursor-pointer text-[12px] transition-[background-color,color,border-color] duration-150 border-l-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#40a9ff] focus-visible:-outline-offset-2 ${
                                  isSubActive
                                    ? 'bg-[#1890ff]/15 border-[#1890ff] text-[#69b1ff] font-medium'
                                    : 'border-transparent text-white/60 hover:text-white/90 hover:bg-white/[0.04]'
                                }`}
                                onClick={() => handleMenuClick(item.key, sub)}
                              >
                                {sub}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div key={item.key}>
                    <div
                      className={`flex items-center justify-between px-4 py-2.5 cursor-pointer text-[13px] transition-colors ${
                        activeMenu === item.key
                          ? 'bg-[#1890ff] text-white'
                          : 'text-white/70 hover:bg-white/5 hover:text-white'
                      }`}
                      onClick={() => handleMenuClick(item.key, item.children[0])}
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-[14px]">{item.key === 'config' ? '⚙' : '📋'}</span>
                        {item.label}
                      </span>
                      {item.children.length > 0 && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50">
                          <path d="M9 18l6-6-6-6"/>
                        </svg>
                      )}
                    </div>
                    {item.children.length > 0 && activeMenu === item.key && (
                      <div className="bg-[#000c17]">
                        {item.children.map((sub) => (
                          <div
                            key={sub}
                            className={`px-8 py-2 cursor-pointer text-[12px] transition-colors ${
                              activeSubMenu === sub
                                ? 'bg-[#1890ff]/20 text-[#1890ff]'
                                : 'text-white/50 hover:text-white/80'
                            }`}
                            onClick={() => handleMenuClick(item.key, sub)}
                          >
                            {sub}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </aside>
        )}

        {/* 右侧内容区 */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* 标签栏 */}
          <div className="flex items-center bg-white border-b border-gray-200 px-2 flex-shrink-0 overflow-x-auto">
            {tabs.map((tab) => {
              const isHomeTab = ['banner'].includes(tab.key);
              if (isHomeTab) {
                const isTabActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-current={isTabActive ? 'page' : undefined}
                    className={`flex items-center gap-1 px-3 py-2.5 text-[12px] cursor-pointer whitespace-nowrap border-b-2 transition-colors bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1890ff] focus-visible:-outline-offset-2 ${
                      isTabActive
                        ? 'border-[#1890ff] text-[#1890ff] font-medium'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                    onClick={() => handleTabClick(tab.key)}
                  >
                    {tab.label}
                  </button>
                );
              }
              return (
                <div
                  key={tab.key}
                  className={`flex items-center gap-1 px-3 py-2.5 text-[12px] cursor-pointer whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? 'border-[#1890ff] text-[#1890ff] font-medium'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                  onClick={() => handleTabClick(tab.key)}
                >
                  {tab.icon && <span>{tab.icon}</span>}
                  {tab.label}
                  {activeTab === tab.key && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-1 opacity-40">
                      <path d="M18 6L6 18M6 6l12 12"/>
                    </svg>
                  )}
                </div>
              );
            })}
          </div>

          {/* 工作区 */}
          <div className="flex-1 min-w-0 overflow-y-auto bg-gray-50">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
