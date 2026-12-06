
function ProfileSection({ title, subtitle, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        {Icon && (
          <div className="rounded-xl bg-indigo-50 p-2.5">
            <Icon size={20} className="text-indigo-600" />
          </div>
        )}

        <div>
          <h2 className="text-lg font-bold text-slate-800">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 text-sm text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

export default ProfileSection;
