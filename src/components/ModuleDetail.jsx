import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ModuleDetail() {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const [course, setCourse] = useState(null);
  const [module, setModule] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchModule = async () => {
      try {
        setIsLoading(true);
        setError("");

        const token = localStorage.getItem("authToken");
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/courses/my-courses/enrolled`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to load enrolled courses");
        }

        const data = await response.json();
        const matchedCourse = Array.isArray(data)
          ? data.find((item) => String(item._id) === String(courseId))
          : null;

        if (!matchedCourse) {
          navigate("/login");
          return;
        }

        const matchedModule =
          matchedCourse.modules?.find(
            (m, index) => String(m._id || m.id || index) === String(moduleId),
          ) || null;

        if (!matchedModule) {
          setError("Module not found.");
          setCourse(matchedCourse);
          return;
        }

        setCourse(matchedCourse);
        setModule(matchedModule);
      } catch (err) {
        console.error("Failed to fetch module:", err);
        setError("Unable to load module right now.");
      } finally {
        setIsLoading(false);
      }
    };

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    fetchModule();
  }, [courseId, moduleId, isAuthenticated, navigate]);

  const moduleIndex = useMemo(() => {
    if (!course?.modules || !module) return -1;
    return course.modules.findIndex(
      (m, index) => String(m._id || m.id || index) === String(moduleId),
    );
  }, [course, module, moduleId]);

  const previousModule = useMemo(() => {
    if (!course?.modules || moduleIndex <= 0) return null;
    return course.modules[moduleIndex - 1];
  }, [course, moduleIndex]);

  const nextModule = useMemo(() => {
    if (
      !course?.modules ||
      moduleIndex < 0 ||
      moduleIndex >= course.modules.length - 1
    ) {
      return null;
    }
    return course.modules[moduleIndex + 1];
  }, [course, moduleIndex]);

  const progress =
    typeof module?.progress === "number"
      ? module.progress
      : module?.completed || module?.isCompleted || module?.done
        ? 100
        : 0;

  if (!isAuthenticated) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFF9F4] flex items-center justify-center">
        <p className="text-slate-600">Loading module...</p>
      </div>
    );
  }

  if (error || !course || !module) {
    return (
      <div className="min-h-screen bg-[#FFF9F4] flex items-center justify-center px-4">
        <div className="rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-semibold text-slate-900">
            {error || "Module not found"}
          </p>
          <button
            onClick={() => navigate(`/courses/${courseId}/modules`)}
            className="mt-4 rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
          >
            Back to Modules
          </button>
        </div>
      </div>
    );
  }

  const title = module.title || module.name || "Module";
  const content =
    module.content ||
    module.description ||
    module.summary ||
    "No module content provided.";

  const items = module.topics || module.outcomes || module.points || [];

  return (
    <div className="min-h-screen bg-[#FFF9F4] text-slate-800">
      <header className="sticky top-0 z-50 border-b border-orange-100/70 bg-[#FFF9F4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 shadow-sm"
            >
              <span className="text-lg font-bold">SF</span>
            </button>
            <div>
              <p className="text-lg font-semibold tracking-tight text-slate-900">
                Skill Forge
              </p>
              <p className="text-xs text-slate-500">Module</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-slate-700 sm:inline">
              {user?.name || "Learner"}
            </span>
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-orange-300 hover:bg-orange-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-10 text-white shadow-xl shadow-orange-200 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                {course.title}
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-3xl text-white/90 leading-7">
                {module.description ||
                  "Module details and content are shown below."}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate(`/courses/${courseId}/modules`)}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-orange-700 transition hover:bg-orange-50"
                >
                  Back to Modules
                </button>
                <button
                  onClick={() => navigate(`/courses/${courseId}`)}
                  className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Course Details
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-white/10 p-6 backdrop-blur-md">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                Module Progress
              </p>
              <p className="mt-3 text-4xl font-bold">{progress}%</p>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-orange-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">
              Module Content
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              What this module covers
            </h2>

            <p className="mt-4 leading-7 text-slate-600">{content}</p>

            {Array.isArray(items) && items.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-slate-900">
                  Topics / Learning points
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-orange-100 bg-orange-50/60 p-5"
                    >
                      <p className="font-medium text-slate-800">
                        {typeof item === "string"
                          ? item
                          : item.title || item.name || `Point ${index + 1}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-orange-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">
              Details
            </p>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-orange-50/60 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                  Course
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {course.title}
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50/60 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                  Module Status
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {progress === 100 ? "Completed" : "In progress"}
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50/60 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                  Module Number
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {moduleIndex >= 0 ? moduleIndex + 1 : "-"}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              {previousModule && (
                <button
                  onClick={() =>
                    navigate(
                      `/courses/${courseId}/modules/${previousModule._id || previousModule.id || moduleIndex - 1}`,
                    )
                  }
                  className="rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-orange-50"
                >
                  Previous Module
                </button>
              )}
              {nextModule && (
                <button
                  onClick={() =>
                    navigate(
                      `/courses/${courseId}/modules/${nextModule._id || nextModule.id || moduleIndex + 1}`,
                    )
                  }
                  className="rounded-full bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
                >
                  Next Module
                </button>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
