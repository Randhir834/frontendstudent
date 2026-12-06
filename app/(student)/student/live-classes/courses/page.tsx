'use client';

import { useDataRefresh } from '@/hooks/useDataRefresh';

import { PageLoading } from '@/components/ui/LoadingSpinner';
import { canJoinLiveClass, getLiveClassStatus, isLiveClassAvailable } from '@/lib/liveClassTiming';
import { useLiveClassClock } from '@/hooks/useLiveClassClock';

import { useEffect, useMemo, useState, Suspense } from 'react';
import { Calendar, Clock, ExternalLink, AlertCircle, BookOpen, Video, User } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { liveClassService } from '@/services/liveClassService';
import Link from 'next/link';

interface LiveClass {
  id: number;
  title: string;
  description: string;
  meet_link: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  instructor_name: string;
  created_at: string;
}

interface CourseWithLiveClasses {
  course_id: number;
  course_title: string;
  course_description: string;
  thumbnail_url: string;
  progress: number;
  enrollment_status: string;
  live_classes: LiveClass[];
}

function StudentCourseLiveClassesContent() {
  const [enrolledCourses, setCourses] = useState<CourseWithLiveClasses[]>([]);
  const classTimings = useMemo(() => enrolledCourses.flatMap((course) => course.live_classes), [enrolledCourses]);
  const now = useLiveClassClock(classTimings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCoursesWithLiveClasses = async (background = false) => {
    try {
      if (!background) setLoading(true);
      const data = await liveClassService.getCoursesWithLiveClasses();
      setCourses(data.courses || []);
      setError('');
    } catch (err) {
      if (background) throw err;
      console.error('Failed to fetch courses with live classes:', err);
      setError('Failed to load courses');
      setCourses([]);
    } finally {
      if (!background) setLoading(false);
    }
  };

  useDataRefresh('live-classes enrollments courses', () => fetchCoursesWithLiveClasses(true));

  useEffect(() => {

    fetchCoursesWithLiveClasses();
  }, []);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getTimeUntilClass = (scheduledAt: string) => {
    const now = new Date();
    const classTime = new Date(scheduledAt);
    const diff = classTime.getTime() - now.getTime();

    if (diff < 0) return 'Class ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `In ${days} day${days > 1 ? 's' : ''}`;
    }

    if (hours > 0) {
      return `In ${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
      return `In ${minutes} minutes`;
    }

    return 'Starting now!';
  };

  const courses = enrolledCourses.map((course) => ({
    ...course,
    live_classes: course.live_classes.filter((liveClass) => isLiveClassAvailable(liveClass, now)),
  }));
  const totalUpcomingClasses = courses.reduce((sum, course) => sum + course.live_classes.length, 0);

  return (
    <>
      <div className="p-3 sm:p-4 md:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-[#1E3A5F]">My Course Live Classes</h1>
            <p className="text-xs sm:text-sm text-[#78909C] mt-1">
              View upcoming live classes organized by course
            </p>
          </div>

          <Link href="/student/live-classes">
            <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto">
              <Calendar className="size-4" />
              View All Classes
            </Button>
          </Link>
        </div>

        {/* Stats Card */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-around">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#1E3A5F]">{courses.length}</div>
                <div className="text-xs sm:text-sm text-[#78909C]">Enrolled Courses</div>
              </div>
              <div className="h-12 w-px bg-[#E0E0E0]" />
              <div className="text-center">
                <div className="text-2xl font-bold text-[#1E88E5]">{totalUpcomingClasses}</div>
                <div className="text-xs sm:text-sm text-[#78909C]">Upcoming Classes</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading ? <PageLoading /> : courses.length === 0 ? (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <BookOpen className="size-12 text-[#E0E0E0] mx-auto mb-4" />
                <h3 className="text-lg font-medium text-[#1E3A5F] mb-2">
                  No enrolled courses
                </h3>
                <p className="text-sm text-[#78909C] mb-6">
                  Enroll in courses to see their upcoming live classes here.
                </p>
                <Link href="/student/courses">
                  <Button className="flex items-center gap-2 mx-auto">
                    <BookOpen className="size-4" />
                    Browse Courses
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {courses.map((course) => {
              return (
                <Card key={course.course_id} className="min-w-0 hover:shadow-lg transition-shadow">
                  <CardHeader className="border-b border-[#E0E0E0]">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-[#1E88E5]/10 rounded-lg flex-shrink-0">
                        <BookOpen className="size-5 text-[#1E88E5]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base sm:text-lg truncate">
                          {course.course_title}
                        </CardTitle>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-[#78909C]">
                          <div className="flex items-center gap-1">
                            <Video className="size-3" />
                            {course.live_classes.length} upcoming {course.live_classes.length === 1 ? 'class' : 'classes'}
                          </div>
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <div className="w-16 h-1.5 rounded-full bg-[#E0E0E0] overflow-hidden" aria-hidden="true">
                              <div className="h-full rounded-full bg-[#1E88E5]" style={{ width: `${Math.min(100, Math.max(0, course.progress || 0))}%` }} />
                            </div>
                            {course.progress}% complete
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4">
                    {course.live_classes.length === 0 ? (
                      <div className="text-center py-8">
                        <Video className="size-10 text-[#E0E0E0] mx-auto mb-3" />
                        <p className="text-sm text-[#78909C]">
                          No upcoming live classes scheduled
                        </p>
                        <p className="text-xs text-[#B0BEC5] mt-1">
                          Your instructor will schedule classes soon
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto">
                        {course.live_classes.map((liveClass) => {
                          const isLive = getLiveClassStatus(liveClass, now) === 'live';
                          const timeUntil = isLive ? 'Live Now' : getTimeUntilClass(liveClass.scheduled_at);
                          const timeUntilStart = Date.parse(liveClass.scheduled_at) - now;
                          const isStartingSoon = timeUntilStart > 0 && timeUntilStart < 15 * 60 * 1000;

                          return (
                            <div
                              key={liveClass.id}
                              className={`p-3 rounded-lg border transition-all ${
                                isStartingSoon
                                  ? 'border-[#1E88E5] bg-[#1E88E5]/5'
                                  : 'border-[#E0E0E0] bg-[#FAFAFA]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm font-semibold text-[#1E3A5F] truncate">
                                    {liveClass.title}
                                  </h4>
                                  
                                  {liveClass.instructor_name && (
                                    <div className="flex items-center gap-1 mt-1 text-xs text-[#78909C]">
                                      <User className="size-3" />
                                      {liveClass.instructor_name}
                                    </div>
                                  )}

                                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-[#78909C]">
                                    <div className="flex items-center gap-1">
                                      <Calendar className="size-3" />
                                      {formatDateTime(liveClass.scheduled_at)}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className="size-3" />
                                      {liveClass.duration_minutes} min
                                    </div>
                                  </div>

                                  <div className={`inline-flex items-center gap-1 mt-2 text-xs font-medium ${
                                    isStartingSoon ? 'text-[#1E88E5]' : 'text-[#AB47BC]'
                                  }`}>
                                    <span className={`inline-block size-2 rounded-full ${
                                      isStartingSoon ? 'bg-[#1E88E5]' : 'bg-[#AB47BC]'
                                    }`} />
                                    {timeUntil}
                                  </div>

                                  {/* Description - Hidden */}
                                </div>

                                {canJoinLiveClass(liveClass, now) && <a
                                  href={liveClass.meet_link}
                                  onClick={(event) => { if (!canJoinLiveClass(liveClass)) event.preventDefault(); }}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                                    isStartingSoon
                                      ? 'bg-[#1E88E5] text-white hover:bg-[#1565C0]'
                                      : 'bg-[#AB47BC] text-white hover:bg-[#6d28d9]'
                                  }`}
                                  title="Join Google Meet"
                                >
                                  <ExternalLink className="size-4" />
                                </a>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default function StudentCourseLiveClassesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <StudentCourseLiveClassesContent />
    </Suspense>
  );
}
