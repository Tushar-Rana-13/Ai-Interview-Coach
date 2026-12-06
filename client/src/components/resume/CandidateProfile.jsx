
import {
  UserRound,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  FolderKanban,
} from "lucide-react";

import ProfileSection from "./ProfileSection";
import SkillBadge from "./SkillBadge";

function CandidateProfile({ profile }) {
  if (!profile) return null;

  return (
    <div className="mt-8 space-y-6">

      {/* Professional Summary */}
      <ProfileSection
        title="Professional Summary"
        subtitle="AI-generated candidate overview"
        icon={UserRound}
      >
        <p className="text-sm leading-7 text-slate-600">
          {profile.summary || "No summary available."}
        </p>
      </ProfileSection>

      {/* Skills */}
      <ProfileSection
        title="Technical Skills"
        subtitle={`${profile.skills?.length || 0} skills identified`}
        icon={Code2}
      >
        {profile.skills?.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {profile.skills.map((skill, index) => (
              <SkillBadge key={`${skill}-${index}`} skill={skill} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No skills identified.
          </p>
        )}
      </ProfileSection>

      {/* Projects */}
      <ProfileSection
        title="Projects"
        subtitle={`${profile.projects?.length || 0} projects identified`}
        icon={FolderKanban}
      >
        {profile.projects?.length > 0 ? (
          <div className="space-y-5">
            {profile.projects.map((project, index) => (
              <div
                key={`${project.name}-${index}`}
                className="rounded-xl border border-slate-100 p-5"
              >
                <h3 className="font-semibold text-slate-800">
                  {project.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {project.description}
                </p>

                {project.technologies?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((tech, techIndex) => (
                      <span
                        key={`${tech}-${techIndex}`}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {project.responsibilities?.length > 0 && (
                  <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-slate-600">
                    {project.responsibilities.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No projects identified.
          </p>
        )}
      </ProfileSection>

      {/* Experience */}
      <ProfileSection
        title="Work Experience"
        subtitle={`${profile.experience?.length || 0} positions identified`}
        icon={BriefcaseBusiness}
      >
        {profile.experience?.length > 0 ? (
          <div className="space-y-5">
            {profile.experience.map((item, index) => (
              <div
                key={`${item.company}-${index}`}
                className="border-l-2 border-indigo-200 pl-5"
              >
                <h3 className="font-semibold text-slate-800">
                  {item.role}
                </h3>

                <p className="mt-1 text-sm font-medium text-indigo-600">
                  {item.company}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {item.duration}
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>

                {item.technologies?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.technologies.map((tech, techIndex) => (
                      <span
                        key={`${tech}-${techIndex}`}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No work experience identified in this resume.
          </p>
        )}
      </ProfileSection>

      {/* Education */}
      <ProfileSection
        title="Education"
        subtitle={`${profile.education?.length || 0} qualifications identified`}
        icon={GraduationCap}
      >
        {profile.education?.length > 0 ? (
          <div className="space-y-5">
            {profile.education.map((item, index) => (
              <div
                key={`${item.institution}-${index}`}
                className="border-l-2 border-emerald-200 pl-5"
              >
                <h3 className="font-semibold text-slate-800">
                  {item.degree}
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  {item.institution}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {item.field}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {item.startYear} - {item.endYear}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No education information identified.
          </p>
        )}
      </ProfileSection>

      {/* Certifications */}
      <ProfileSection
        title="Certifications"
        subtitle={`${profile.certifications?.length || 0} certifications identified`}
        icon={Award}
      >
        {profile.certifications?.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.certifications.map((item, index) => (
              <div
                key={`${item.name}-${index}`}
                className="rounded-xl border border-slate-100 p-4"
              >
                <h3 className="font-semibold text-slate-800">
                  {item.name}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {item.issuer}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {item.year}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No certifications identified.
          </p>
        )}
      </ProfileSection>

    </div>
  );
}

export default CandidateProfile;
