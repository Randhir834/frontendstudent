'use client';

import { useDataRefresh } from '@/hooks/useDataRefresh';

import { PageLoading } from '@/components/ui/LoadingSpinner';
import { useEffect, useMemo, useState, use } from 'react';
import Link from 'next/link';
import { Users, BookOpen, CheckCircle2, Clock, Star, Award, FileText, Video } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { courseService } from '@/services/courseService';
import { enrollmentService } from '@/services/enrollmentService';
import type { Course } from '@/types';

export default function EnrolledCourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const courseId = Number(id);

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [enrollmentData, setEnrollmentData] = useState<any>(null);

  const fetchAll = async (background = false) => {
    try {
      if (!background) setLoading(true);
      const [courseRes, enrollRes] = await Promise.all([
        courseService.getCourseById(courseId),
        enrollmentService.checkEnrollment(courseId).catch(() => ({ enrolled: false })),
      ]);
      setCourse(courseRes.course || null);
      setEnrolled(!!enrollRes.enrolled);
      setEnrollmentData(enrollRes);
    } catch (error) {
      if (background) throw error;
      console.error('Failed to fetch course:', error);
      setCourse(null);
    } finally {
      if (!background) setLoading(false);
    }
  };

  useDataRefresh('courses enrollments learning materials', () => fetchAll(true));

  useEffect(() => {
    fetchAll();
  }, [courseId]);

  const instructorNames = useMemo(() => {
    if (!course?.instructors?.length) return course?.instructor_name || 'No instructor';
    return course.instructors.map((i) => i.name).join(', ');
  }, [course]);

  if (loading) {
    return <PageLoading />;
  }

  if (!course) {
    return (
      <div className="p-4 md:p-8 max-w-[1200px] mx-auto">
        <Card>
          <CardContent>
            <div className="text-center py-8">
              <BookOpen className="size-12 text-[#E0E0E0] mx-auto mb-3" />
              <p className="text-sm text-[#78909C]">Course not found.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!enrolled) {
    return (
      <div className="p-4 md:p-8 max-w-[1200px] mx-auto">
        <Card>
          <CardContent>
            <div className="text-center py-8">
              <BookOpen className="size-12 text-[#E0E0E0] mx-auto mb-3" />
              <p className="text-sm text-[#78909C]">You are not enrolled in this course.</p>
              <Link href="/student/courses" className="inline-block mt-4">
                <Button variant="outline">Browse Courses</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-[1200px] mx-auto space-y-6">
      {/* Course Header */}
      <div className="space-y-6">
        {/* Main Content */}
        <div className="space-y-6">
          {/* Course Info */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-4">
                {/* Title and Status */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#1E3A5F] mb-2 break-words">
                      {course.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#78909C]">
                      <div className="flex items-center gap-1 min-w-0">
                        <Users className="size-4 shrink-0" />
                        <span className="truncate">{instructorNames}</span>
                      </div>
                      <div className="flex items-center gap-1 whitespace-nowrap">
                        <Clock className="size-4" />
                        <span>{course.duration_value} {course.duration_unit}</span>
                      </div>
                      {course.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="size-4 fill-yellow-400 text-yellow-400" />
                          <span>{course.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                      course.level === 'beginner' ? 'bg-[#EFF6FF] text-[#1E40AF]' :
                      course.level === 'intermediate' ? 'bg-[#FEF3C7] text-[#D97706]' :
                      'bg-[#FEE2E2] text-[#EC407A]'
                    }`}>
                      {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                    </span>
                    <span className="px-3 py-1 text-sm font-medium bg-[#C5E1A5] text-[#1E88E5] rounded-full">
                      Enrolled
                    </span>
                  </div>
                </div>

                {/* Continue Learning Button */}
                <div className="mt-4">
                  <Link href={`/student/learn?courseId=${courseId}`}>
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700">
                      Continue Learning
                    </Button>
                  </Link>
                </div>

                {/* Description */}
                {course.description && (
                  <div>
                    <h3 className="text-lg font-semibold text-[#1E3A5F] mb-2">About This Course</h3>
                    <p className="text-[#78909C] leading-relaxed">{course.description}</p>
                  </div>
                )}

                {/* What You'll Learn */}
                {course.what_you_learn && (
                  <div>
                    <h3 className="text-lg font-semibold text-[#1E3A5F] mb-3">What You'll Learn</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {course.what_you_learn.split('\n').filter(item => item.trim()).map((item, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="size-4 text-[#1E88E5] mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-[#78909C]">{item.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Requirements */}
                {course.requirements && (
                  <div>
                    <h3 className="text-lg font-semibold text-[#1E3A5F] mb-3">Requirements</h3>
                    <div className="space-y-2">
                      {course.requirements.split('\n').filter(item => item.trim()).map((item, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="size-2 bg-[#78909C] rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm text-[#78909C]">{item.trim()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Note: Slot booking has been removed. Progress is now tracked by instructor marking lessons complete. */}
        </div>
      </div>
    </div>
  );
}
