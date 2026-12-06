'use client';

import { useDataRefresh } from '@/hooks/useDataRefresh';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen, Video, 
  Zap, Target
} from 'lucide-react';
import { enrollmentService } from '@/services/enrollmentService';
import { liveClassService, type LiveClass } from '@/services/liveClassService';
import { isLiveClassAvailable } from '@/lib/liveClassTiming';
import { useLiveClassClock } from '@/hooks/useLiveClassClock';
import { userService, UserProfile } from '@/services/userService';
import UpcomingLiveClasses from '@/components/UpcomingLiveClasses';
import { PageLoading } from '@/components/ui/LoadingSpinner';

export default function StudentHomePage() {
  const [enrolledCourses, setEnrolledCourses] = useState(0);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const now = useLiveClassClock(liveClasses);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [classError, setClassError] = useState('');

  const fetchEnrollments = async () => {
    const { enrollments = [] } = await enrollmentService.getEnrollments();
    setEnrolledCourses(enrollments.filter((enrollment: { status: string }) => enrollment.status === 'active').length);
  };

  const fetchClasses = async () => {
    const { liveClasses: classes = [] } = await liveClassService.getLiveClasses();
    setLiveClasses(classes);
    setClassError('');
  };

  const fetchProfile = async () => {
    setUser(await userService.getProfile());
  };

  useEffect(() => {
    void Promise.allSettled([fetchEnrollments(), fetchClasses(), fetchProfile()]).then((results) => {
      if (results[1].status === 'rejected') setClassError('Failed to load live classes');
      setLoading(false);
    });
  }, []);

  useDataRefresh('courses enrollments learning', fetchEnrollments);
  useDataRefresh('live-classes enrollments courses', fetchClasses);
  useDataRefresh('users', fetchProfile);

  if (loading) return <PageLoading />;

  const activeClasses = liveClasses.filter((liveClass) => isLiveClassAvailable(liveClass, now)).length;
  const displayName = user?.name || 'Student';

  return (
    <div className="flex flex-col xl:flex-row">
      {/* Center Content */}
      <main className="flex-1 p-4 sm:p-5 md:p-6 lg:p-8 min-w-0 max-w-[1600px] mx-auto w-full">
        {/* Welcome Message - Enhanced */}
        <div className="mb-6 sm:mb-8 md:mb-10 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-purple-100 to-pink-100 rounded-3xl blur-3xl opacity-30 -z-10"></div>
          <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 sm:p-7 md:p-8 border border-gray-200 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium text-gray-600">Welcome back,</span>
                </div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent break-words mb-3 pb-1 leading-tight">
                  {displayName}!
                </h1>
                <p className="text-sm sm:text-base text-gray-600 max-w-2xl">
                  Keep going! Your next milestone is closer than you think. 🚀
                </p>
              </div>
              <div className="hidden sm:block">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-xl transform rotate-6 hover:rotate-12 transition-transform">
                  <Target className="w-10 h-10 md:w-12 md:h-12 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards - Fully Responsive Grid with Gradients */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-5 mb-8 sm:mb-10 md:mb-12">
          {[
            { 
              label: 'Enrolled Courses', 
              value: String(enrolledCourses),
              icon: BookOpen, 
              gradient: 'from-blue-500 to-cyan-500',
              bgGradient: 'from-blue-50 to-cyan-50',
              shadowColor: 'shadow-blue-500/20',
              href: '/student/my-courses'
            },
            { 
              label: 'Live Classes', 
              value: String(activeClasses),
              icon: Video, 
              gradient: 'from-purple-500 to-pink-500',
              bgGradient: 'from-purple-50 to-pink-50',
              shadowColor: 'shadow-purple-500/20',
              href: '/student/live-classes'
            },
          ].map((card, index) => (
            <Link key={index} href={card.href}>
              <div 
                className={`group relative bg-gradient-to-br ${card.bgGradient} rounded-2xl border border-white shadow-lg hover:shadow-2xl ${card.shadowColor} transition-all duration-300 hover:-translate-y-2 overflow-hidden cursor-pointer`}
              >
                {/* Gradient Overlay on Hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                
                <div className="relative p-4 sm:p-5 md:p-6">
                  <div className="flex flex-col gap-3">
                    {/* Icon */}
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                      <card.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    
                    {/* Stats */}
                    <div>
                      <p className="text-xs sm:text-sm text-gray-600 mb-1 font-medium">{card.label}</p>
                      <p className={`text-3xl sm:text-4xl font-bold bg-gradient-to-br ${card.gradient} bg-clip-text text-transparent pb-2 leading-tight`}>
                        {card.value}
                      </p>
                    </div>
                  </div>
                  
                  {/* Decorative Corner */}
                  <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${card.gradient} opacity-5 rounded-bl-full`}></div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Upcoming Live Classes */}
        <div className="mt-8 sm:mt-10">
          <UpcomingLiveClasses liveClasses={liveClasses} now={now} error={classError} />
        </div>
      </main>
    </div>
  );
}
