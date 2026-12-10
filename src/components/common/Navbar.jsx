import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  Sparkles, 
  Menu, 
  X, 
  ArrowRight, 
  UserCheck, 
  ShieldCheck, 
  LogOut, 
  User, 
  LayoutDashboard 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from './Button';

export const Navbar = ({ onOpenAuth }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const { user, isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = ['home', 'about', 'how-it-works', 'features', 'benefits', 'contact'];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', href: '/#home', id: 'home' },
    { name: 'Browse Jobs', href: '/jobs/discover', id: 'jobs' },
    { name: 'About', href: '/#about', id: 'about' },
    { name: 'How It Works', href: '/#how-it-works', id: 'how-it-works' },
    { name: 'Features', href: '/#features', id: 'features' },
    { name: 'Contact', href: '/#contact', id: 'contact' },
  ];

  const handleNavClick = (href) => {
    setMobileMenuOpen(false);
    if (href.startsWith('/#')) {
      const elementId = href.replace('/#', '');
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate(href);
      }
    } else {
      navigate(href);
    }
  };

  const getDashboardPath = () => {
    if (role === 'farmer') return '/farmer/dashboard';
    if (role === 'worker') return '/worker/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/';
  };

  const getProfilePath = () => {
    if (role === 'farmer') return '/farmer/profile';
    if (role === 'worker') return '/worker/profile';
    return '/';
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-forest-100 py-3.5'
          : 'bg-cream-100/90 backdrop-blur-sm py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link
            to="/"
            onClick={() => handleNavClick('/#home')}
            className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-700 to-forest-800 flex items-center justify-center text-white shadow-md shadow-forest-800/20 group-hover:scale-105 transition-transform">
              <div className="relative">
                <Sprout className="w-6 h-6 text-fresh-400" />
                <Sparkles className="w-3 h-3 text-white absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold text-forest-900 tracking-tight leading-none group-hover:text-forest-700 transition-colors">
                FarmConnect<span className="text-fresh-500 font-black">.AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-stone-500 mt-0.5">
                Workforce Intelligence
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 bg-white/70 px-3 py-1.5 rounded-full border border-forest-100/80 shadow-xs">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-forest-700 text-white font-semibold shadow-xs'
                      : 'text-stone-700 hover:text-forest-700 hover:bg-forest-50'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-50 hover:bg-forest-100 border border-forest-200 text-xs font-bold text-forest-800 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-forest-700" />
                  <span>Dashboard</span>
                </Link>

                {role !== 'admin' && (
                  <Link
                    to={getProfilePath()}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-fresh-50 hover:bg-fresh-100 border border-fresh-200 text-xs font-bold text-fresh-800 transition-colors"
                  >
                    <User className="w-4 h-4 text-fresh-700" />
                    <span>My Profile</span>
                  </Link>
                )}

                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-forest-800 hover:text-forest-900 px-3.5 py-2 rounded-lg hover:bg-forest-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold bg-forest-700 hover:bg-forest-800 text-white px-4 py-2 rounded-xl shadow-md transition-colors"
                >
                  <span>Register</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            {isAuthenticated ? (
              <Link
                to={getDashboardPath()}
                className="px-3 py-1.5 rounded-lg bg-forest-700 text-white text-xs font-bold"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg bg-forest-700 text-white text-xs font-bold"
              >
                Sign In
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-stone-700 hover:bg-forest-100 hover:text-forest-800 focus:outline-none transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-forest-100 px-4 pt-3 pb-6 shadow-xl animate-in fade-in duration-200">
          <div className="space-y-1 mb-5">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${
                  activeSection === item.id
                    ? 'bg-forest-50 text-forest-800 font-bold'
                    : 'text-stone-700 hover:bg-stone-50 hover:text-forest-700'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-stone-100 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl bg-forest-700 text-white text-sm font-bold"
                >
                  Go to Dashboard
                </Link>
                {role !== 'admin' && (
                  <Link
                    to={getProfilePath()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 text-center rounded-xl bg-forest-50 border border-forest-200 text-forest-800 text-sm font-bold"
                  >
                    View & Edit Profile
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/login');
                  }}
                  className="w-full py-2 text-center text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl border border-stone-200 text-stone-800 text-sm font-bold hover:bg-stone-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl bg-forest-700 text-white text-sm font-bold"
                >
                  Register Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
