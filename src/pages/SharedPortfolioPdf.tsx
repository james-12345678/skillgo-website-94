import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronDown, Eye, FileText, GraduationCap, Loader2, Briefcase, Star, ShieldAlert, Layers3 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SimplePDFViewer } from "@/components/SimplePDFViewer";
import { apiFetch } from "@/lib/api";

type SharedEducation = {
  educationLevel?: string | number;
  school?: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
};

type SharedWorkExperience = {
  company?: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
};

type Evaluation = {
  label?: string;
  question?: string;
  candidateAnswer?: string;
  grade?: string;
  justification?: string;
};

type CandidateSummary = {
  readiness?: string;
  aiMaturity?: string;
  finalJustification?: string;
};

type ProjectAiResult = {
  header?: {
    pathChosen?: string;
  };
  evaluations?: Evaluation[];
  candidateSummary?: CandidateSummary;
};

type SharedProject = {
  name?: string;
  duration?: string;
  goal?: string;
  link?: string | null;
  fileUrl?: string | null;
  imageURL?: string | null;
  fileName?: string | null;
  storedFileName?: string | null;
  mimeType?: string | null;
  isExternalEvidenceLink?: boolean;
  projectFeedback?: {
    aiResult?: ProjectAiResult;
  } | null;
};

type SharedPortfolioData = {
  portfolioOwnerName?: string;
  userEducations?: SharedEducation[];
  userWorkExperiences?: SharedWorkExperience[];
  userProjects?: SharedProject[];
};

type PortfolioSummary = {
  educationCount: number;
  experienceCount: number;
  projectCount: number;
  readiness?: string;
  maturity?: string;
  projectJustification?: string;
};

const safeText = (value: unknown, fallback = "Not provided") => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  if (typeof value === "number") return String(value);

  return fallback;
};

const formatDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatRange = (start?: string, end?: string) => {
  const startText = formatDate(start);
  const endText = formatDate(end);
  if (startText && endText) return `${startText} - ${endText}`;
  return startText || endText || "Dates not provided";
};

const getEducationLevelText = (value?: string | number) => {
  if (value === undefined || value === null || value === "") return "Education level not provided";
  return typeof value === "number" ? `Level ${value}` : String(value);
};

const getGradeTone = (grade?: string) => {
  const normalized = String(grade || "").toLowerCase();
  if (normalized.includes("excellent") || normalized.includes("strong") || normalized.includes("good")) return "success";
  if (normalized.includes("need") || normalized.includes("fair")) return "warning";
  if (normalized.includes("unsatisfactory") || normalized.includes("poor") || normalized.includes("risk")) return "danger";
  return "default";
};

const getProjectEvidenceSource = (project?: SharedProject | null) => {
  if (!project) return "";
  return project.fileUrl || project.imageURL || project.link || "";
};

const getProjectEvidenceName = (project?: SharedProject | null) => {
  if (!project) return "Project Document";
  return project.storedFileName || project.fileName || project.link || "Project Document";
};

const getProjectEvidenceMimeType = (project?: SharedProject | null) => {
  if (!project) return "";
  if (project.mimeType) return project.mimeType;

  const source = getProjectEvidenceSource(project).toLowerCase();
  if (source.endsWith(".pdf")) return "application/pdf";
  if (/\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(source)) return "image/jpeg";
  return "";
};

const getSummary = (portfolio: SharedPortfolioData): PortfolioSummary => {
  const projects = portfolio.userProjects ?? [];
  const firstProjectResult = projects.map((project) => project.projectFeedback?.aiResult).find(Boolean) as ProjectAiResult | undefined;
  const summary = firstProjectResult?.candidateSummary;

  return {
    educationCount: portfolio.userEducations?.length ?? 0,
    experienceCount: portfolio.userWorkExperiences?.length ?? 0,
    projectCount: projects.length,
    readiness: summary?.readiness,
    maturity: summary?.aiMaturity,
    projectJustification: summary?.finalJustification,
  };
};

const SharedPortfolioPdf = () => {
  const { token } = useParams<{ token: string }>();
  const [portfolio, setPortfolio] = useState<SharedPortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadPortfolio = async () => {
      if (!token) {
        setError("Invalid token");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const response = await apiFetch(`/api/users/portfolio/${token}`, {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json",
            "Cache-Control": "no-cache, no-store, max-age=0",
            Pragma: "no-cache",
          },
        });

        if (!response.ok) {
          const message = (await response.text().catch(() => "")).trim().toLowerCase();
          if (response.status === 400 || response.status === 401 || response.status === 403 || response.status === 404 || message.includes("invalid token")) {
            throw new Error("Invalid token");
          }

          throw new Error(message || "Unable to open this shared portfolio.");
        }

        const payload = await response.json().catch(() => null);
        const sharedPortfolio = (payload?.data ?? payload) as SharedPortfolioData | null;

        if (!sharedPortfolio || typeof sharedPortfolio !== "object") {
          throw new Error("The shared portfolio response was empty.");
        }

        if (!mounted) return;
        setPortfolio(sharedPortfolio);
        document.title = `${safeText(sharedPortfolio.portfolioOwnerName, "Portfolio")} - VERIFY LTD`;
      } catch (loadError) {
        if (!mounted) return;
        setError(loadError instanceof Error ? loadError.message : "Unable to open this shared portfolio.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    void loadPortfolio();

    return () => {
      mounted = false;
    };
  }, [token]);

  const summary = useMemo(() => (portfolio ? getSummary(portfolio) : null), [portfolio]);
  const projects = portfolio?.userProjects ?? [];
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number | null>(null);
  const [viewingFile, setViewingFile] = useState<{ projectIndex: number; url: string; name: string; type: string } | null>(null);
  const [fileBlob, setFileBlob] = useState<Blob | null>(null);
  const [fileBlobUrl, setFileBlobUrl] = useState<string | null>(null);
  const [pdfArrayBuffer, setPdfArrayBuffer] = useState<ArrayBuffer | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    if (selectedProjectIndex === null) return;
    if (selectedProjectIndex >= projects.length) {
      setSelectedProjectIndex(null);
    }
  }, [projects.length, selectedProjectIndex]);

  useEffect(() => {
    if (selectedProjectIndex === null) {
      setViewingFile(null);
      return;
    }

    setViewingFile((current) => (current?.projectIndex === selectedProjectIndex ? current : null));
  }, [selectedProjectIndex]);

  useEffect(() => {
    let mounted = true;

    const loadEvidence = async () => {
      if (!viewingFile) {
        setFileBlob(null);
        setFileBlobUrl(null);
        setPdfArrayBuffer(null);
        setFileError("");
        setIsLoadingFile(false);
        return;
      }

      setIsLoadingFile(true);
      setFileError("");
      setFileBlob(null);
      setFileBlobUrl(null);
      setPdfArrayBuffer(null);

      try {
        const response = await apiFetch(viewingFile.url, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load evidence.");
        }

        const blob = await response.blob();
        if (!mounted) return;
        setFileBlob(blob);
      } catch (loadError) {
        if (!mounted) return;
        setFileError(loadError instanceof Error ? loadError.message : "Unable to load evidence.");
      } finally {
        if (mounted) setIsLoadingFile(false);
      }
    };

    void loadEvidence();

    return () => {
      mounted = false;
    };
  }, [viewingFile]);

  useEffect(() => {
    if (!fileBlob) return;

    const url = URL.createObjectURL(fileBlob);
    setFileBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [fileBlob]);

  useEffect(() => {
    let mounted = true;

    if (!fileBlob) {
      setPdfArrayBuffer(null);
      return;
    }

    const isPdf = fileBlob.type === "application/pdf" || viewingFile?.type === "application/pdf" || viewingFile?.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setPdfArrayBuffer(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (!mounted) return;
      setPdfArrayBuffer(reader.result as ArrayBuffer);
    };
    reader.onerror = () => {
      if (!mounted) return;
      setPdfArrayBuffer(null);
    };
    reader.readAsArrayBuffer(fileBlob);

    return () => {
      mounted = false;
      try {
        reader.abort();
      } catch {
        // ignore abort errors
      }
    };
  }, [fileBlob, viewingFile?.type, viewingFile?.name]);

  const selectedProject = selectedProjectIndex !== null ? projects[selectedProjectIndex] ?? null : null;
  const selectedProjectResult = selectedProject?.projectFeedback?.aiResult ?? null;
  const selectedProjectEvaluations = selectedProjectResult?.evaluations ?? [];
  const selectedProjectEvidenceUrl = getProjectEvidenceSource(selectedProject);
  const selectedProjectEvidenceName = getProjectEvidenceName(selectedProject);
  const selectedProjectEvidenceMimeType = getProjectEvidenceMimeType(selectedProject);
  const selectedProjectEvidenceIsLinkOnly = Boolean(
    selectedProjectEvidenceUrl &&
    (selectedProject?.isExternalEvidenceLink || (!selectedProject?.fileUrl && selectedProject?.link && /^https?:\/\//i.test(selectedProject.link)))
  );
  const isSelectedProjectEvidenceOpen = selectedProjectIndex !== null && viewingFile?.projectIndex === selectedProjectIndex;
  const isSelectedProjectEvidenceImage = Boolean(fileBlob && (fileBlob.type.startsWith("image/") || selectedProjectEvidenceMimeType.startsWith("image/")));
  const isSelectedProjectEvidencePdf = Boolean(fileBlob && (fileBlob.type === "application/pdf" || selectedProjectEvidenceMimeType === "application/pdf"));

  const handleSelectProject = (projectIndex: number) => {
    const project = projects[projectIndex] ?? null;
    setSelectedProjectIndex(projectIndex);

    if (!project) {
      setViewingFile(null);
      return;
    }

    const evidenceUrl = getProjectEvidenceSource(project);
    const evidenceName = getProjectEvidenceName(project);
    const evidenceMimeType = getProjectEvidenceMimeType(project);

    if (!evidenceUrl || project.isExternalEvidenceLink || (!project.fileUrl && project.link && /^https?:\/\//i.test(project.link))) {
      setViewingFile(null);
      return;
    }

    setViewingFile({
      projectIndex,
      url: evidenceUrl,
      name: evidenceName,
      type: evidenceMimeType,
    });
  };

  const handleToggleProjectEvidence = () => {
    if (!selectedProject || !selectedProjectEvidenceUrl) return;

    if (isSelectedProjectEvidenceOpen) {
      setViewingFile(null);
      return;
    }

    if (selectedProject.isExternalEvidenceLink || (!selectedProject.fileUrl && selectedProject.link && /^https?:\/\//i.test(selectedProject.link))) {
      window.open(selectedProjectEvidenceUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setViewingFile({
      projectIndex: selectedProjectIndex,
      url: selectedProjectEvidenceUrl,
      name: selectedProjectEvidenceName,
      type: selectedProjectEvidenceMimeType,
    });
  };

  const renderEmptyState = () => (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <FileText className="h-8 w-8 text-slate-400" />
      <div className="space-y-1">
        <p className="text-base font-semibold text-slate-900">Unable to open report</p>
        <p className="max-w-xl text-sm text-slate-600">{error || "No data available."}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">VERIFY LTD</p>
              <h1 className="text-2xl font-bold text-slate-900">Interactive shared portfolio</h1>
              <p className="text-sm text-slate-600">
                Recruiters can review the candidate summary first, then open each project to inspect the evidence and reasoning.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="rounded-full bg-slate-100 text-slate-700 hover:bg-slate-100">
Recruiter view
              </Badge>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-logo-blue" />
              <div className="space-y-1">
                <p className="text-base font-semibold text-slate-900">Loading shared portfolio</p>
                <p className="text-sm text-slate-600">Preparing an interactive overview.</p>
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">{renderEmptyState()}</div>
        ) : portfolio ? (
          <div className="flex flex-col gap-4">
            <Card className="order-1 border-slate-200 shadow-sm">
              <CardContent className="grid gap-3 p-5 md:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Owner</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{safeText(portfolio.portfolioOwnerName, "Portfolio")}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Educations</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{summary?.educationCount ?? 0}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Experience</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{summary?.experienceCount ?? 0}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Projects</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{summary?.projectCount ?? 0}</p>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-logo-gold" />
                    <h2 className="text-lg font-bold text-slate-900">Candidate summary</h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs uppercase tracking-wider text-slate-400">Readiness</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{safeText(summary?.readiness)}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs uppercase tracking-wider text-slate-400">AI maturity</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{safeText(summary?.maturity)}</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Final justification</p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">{safeText(summary?.projectJustification)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-logo-blue" />
                    <h2 className="text-lg font-bold text-slate-900">Recruiter guidance</h2>
                  </div>
                  <ul className="space-y-3 text-sm text-slate-600">
                    <li className="flex gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-logo-gold" />Start with the summary cards.</li>
                    <li className="flex gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-logo-gold" />Open a project to see questions, answers, and grades.</li>
                    <li className="flex gap-2"><span className="mt-1 h-2 w-2 rounded-full bg-logo-gold" />Use the verified skills viewer below for a dashboard-like walkthrough.</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card className="order-3 border-slate-200 shadow-sm">
              <CardHeader className="pb-3 pt-5">
                <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-logo-blue" />
                  Candidate projects and evidence
                </CardTitle>
                <p className="text-sm text-slate-600">
                  Pick a project to review the thought process, supporting evidence, and assessment summary.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                {projects.length ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {projects.map((project, index) => (
                        <Button
                          key={`${project.name || "project"}-${index}`}
                          type="button"
                          variant={selectedProjectIndex === index ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleSelectProject(index)}
                          className={selectedProjectIndex === index ? "bg-logo-gold text-slate-900 hover:bg-logo-gold/90" : "border-slate-200 text-slate-700 hover:border-logo-gold hover:text-logo-gold"}
                        >
                          {safeText(project.name, `Project ${index + 1}`)}
                        </Button>
                      ))}
                    </div>

                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">Click a project name to load its evidence and thought process.</p>

                    {selectedProject ? (
                      <div className="space-y-4 rounded-2xl border border-logo-blue/10 bg-gradient-to-br from-logo-blue/5 via-white to-logo-gold/5 p-5 shadow-sm">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-xs uppercase tracking-wider text-slate-400">Selected project</p>
                            <h3 className="text-xl font-black text-logo-blue">{safeText(selectedProject.name, "Untitled project")}</h3>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {selectedProjectResult?.candidateSummary?.readiness ? (
                              <Badge variant="secondary" className="rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                                {selectedProjectResult.candidateSummary.readiness}
                              </Badge>
                            ) : null}
                            {selectedProjectResult?.header?.pathChosen ? (
                              <Badge variant="secondary" className="rounded-full bg-blue-50 text-blue-700 hover:bg-blue-50">
                                {selectedProjectResult.header.pathChosen}
                              </Badge>
                            ) : null}
                          </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-3">
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-xs uppercase tracking-wider text-slate-400">Duration</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{safeText(selectedProject.duration)}</p>
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-xs uppercase tracking-wider text-slate-400">Goal</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{safeText(selectedProject.goal)}</p>
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-xs uppercase tracking-wider text-slate-400">Supporting file</p>
                            <p className="mt-1 break-all text-sm font-semibold text-slate-900">{safeText(selectedProject.fileName, "No file uploaded")}</p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <p className="text-xs uppercase tracking-wider text-slate-400">Final assessment</p>
                          <p className="mt-1 text-sm leading-6 text-slate-700">{safeText(selectedProjectResult?.candidateSummary?.finalJustification)}</p>
                        </div>

                        <div className="rounded-2xl border border-logo-blue/10 bg-white p-5 shadow-sm">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-logo-gold" />
                            <p className="text-sm font-semibold text-slate-900">Questions and answers</p>
                          </div>

                          <Accordion type="multiple" className="mt-4 space-y-2">
                            {selectedProjectEvaluations.length ? (
                              selectedProjectEvaluations.map((evaluation, evaluationIndex) => {
                                const tone = getGradeTone(evaluation.grade);
                                return (
                                  <AccordionItem key={`${selectedProjectIndex}-${evaluationIndex}`} value={`${selectedProjectIndex}-evaluation-${evaluationIndex}`} className="rounded-xl border border-slate-200 bg-slate-50 px-4">
                                    <AccordionTrigger className="py-4 text-left hover:no-underline">
                                      <div className="flex w-full flex-col gap-2 pr-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                          <p className="text-xs uppercase tracking-wider text-slate-400">{safeText(evaluation.label, `Question ${evaluationIndex + 1}`)}</p>
                                          <p className="text-sm font-semibold text-slate-900">{safeText(evaluation.question)}</p>
                                        </div>
                                        <Badge
                                          variant="secondary"
                                          className={
                                            tone === "success"
                                              ? "rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                              : tone === "warning"
                                                ? "rounded-full bg-amber-50 text-amber-700 hover:bg-amber-50"
                                                : tone === "danger"
                                                  ? "rounded-full bg-red-50 text-red-700 hover:bg-red-50"
                                                  : "rounded-full bg-slate-100 text-slate-700 hover:bg-slate-100"
                                          }
                                        >
                                          {safeText(evaluation.grade)}
                                        </Badge>
                                      </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                      <div className="space-y-3">
                                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                                          <p className="text-xs uppercase tracking-wider text-slate-400">Candidate answer</p>
                                          <p className="mt-1 text-sm leading-6 text-slate-700">{safeText(evaluation.candidateAnswer)}</p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                                          <p className="text-xs uppercase tracking-wider text-slate-400">Justification</p>
                                          <p className="mt-1 text-sm leading-6 text-slate-700">{safeText(evaluation.justification)}</p>
                                        </div>
                                      </div>
                                    </AccordionContent>
                                  </AccordionItem>
                                );
                              })
                            ) : (
                              <p className="text-sm text-slate-500">No evaluation breakdown was shared for this project.</p>
                            )}
                          </Accordion>
                        </div>

                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">No verified skills data is available for this portfolio.</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-slate-500">No project records were shared.</p>
                )}
              </CardContent>
            </Card>

            <Accordion type="multiple" className="order-2 space-y-4">
              <AccordionItem value="education" className="rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
                <AccordionTrigger className="py-5 text-left hover:no-underline">
                  <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <GraduationCap className="h-4 w-4 text-logo-blue" />
                    Education
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex justify-start">
                    <div className="flex flex-col gap-6 w-full md:w-1/2">
                      {(portfolio.userEducations ?? []).length ? (
                        portfolio.userEducations!.map((education, index) => (
                          <Card key={`${education.school || education.fieldOfStudy || index}`} className="border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col relative group">
                            <CardHeader className="pb-3 pt-6 px-6">
                              <div className="space-y-2">
                                <CardTitle className="text-base font-bold text-slate-900 leading-tight pr-16">
                                  {getEducationLevelText(education.educationLevel)}
                                </CardTitle>
                                <div className="flex items-center text-xs text-slate-500 font-medium">
                                  <span>{formatRange(education.startDate, education.endDate)}</span>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="px-6 pb-6 flex-1 space-y-4">
                              <div className="space-y-1">
                                <p className="text-xs uppercase tracking-wider text-slate-400">School</p>
                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{safeText(education.school, "School not provided")}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs uppercase tracking-wider text-slate-400">Field of study</p>
                                <p className="text-sm text-slate-600 leading-relaxed font-medium">{safeText(education.fieldOfStudy, "Field of study not provided")}</p>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">No education records were shared.</p>
                      )}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="experience" className="rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
                <AccordionTrigger className="py-5 text-left hover:no-underline">
                  <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Briefcase className="h-4 w-4 text-logo-blue" />
                    Experience
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex justify-end">
                    <div className="flex flex-col gap-6 w-full md:w-1/2">
                      {(portfolio.userWorkExperiences ?? []).length ? (
                        portfolio.userWorkExperiences!.map((experience, index) => (
                          <Card key={`${experience.company || experience.role || index}`} className="border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col relative group">
                            <CardHeader className="pb-3 pt-6 px-6">
                              <div className="space-y-2">
                                <CardTitle className="text-base font-bold text-slate-900 leading-tight pr-16">
                                  {safeText(experience.role, "Role not provided")}
                                </CardTitle>
                                <div className="flex flex-col gap-1">
                                  <span className="text-xs font-semibold text-logo-blue">{safeText(experience.company, "Company not provided")}</span>
                                  <div className="flex items-center text-xs text-slate-500 font-medium">
                                    <span>{formatRange(experience.startDate, experience.endDate)}</span>
                                  </div>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="px-6 pb-6 flex-1">
                              <p className="text-sm text-slate-600 leading-relaxed font-medium">{safeText(experience.description, "No description provided")}</p>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">No work experience records were shared.</p>
                      )}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="projects" className="hidden rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
                <AccordionTrigger className="py-5 text-left hover:no-underline">
                  <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Layers3 className="h-4 w-4 text-logo-blue" />
                    Projects and evaluations
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <Accordion type="multiple" className="space-y-3">
                    <p className="text-sm text-slate-500">No project records were shared.</p>
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default SharedPortfolioPdf;
