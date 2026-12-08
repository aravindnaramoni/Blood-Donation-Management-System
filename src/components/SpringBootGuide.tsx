import React from 'react';

const PROJECT_MODULES = [
  { layer: 'Build & Config', files: 'pom.xml, application.properties, sql/schema.sql, README.md' },
  { layer: 'JPA Entities (5 Tables)', files: 'User.java, Donor.java, BloodInventory.java, BloodRequest.java, Donation.java' },
  { layer: 'Spring Data Repositories', files: 'UserRepository, DonorRepository, BloodInventoryRepository, BloodRequestRepository, DonationRepository' },
  { layer: 'Validation DTOs', files: 'DonorRegistrationDto, RecipientRegistrationDto, DonorProfileUpdateDto, BloodRequestDto, DonationRecordDto, InventoryUpdateDto, AdminSetupDto' },
  { layer: 'Services & Business Logic', files: 'UserService, DonorService, BloodRequestService, BloodInventoryService, DonationService, DashboardService, CustomUserDetailsService' },
  { layer: 'Spring Security & Config', files: 'SecurityConfig (BCrypt + RBAC), CustomAuthenticationSuccessHandler, DataInitializer, GlobalExceptionHandler' },
  { layer: 'MVC Controllers', files: 'HomeController, AuthController, AdminController, DonorController, RecipientController' },
  { layer: 'Thymeleaf + Bootstrap 5', files: 'templates/index.html, auth/*, admin/*, donor/*, recipient/*, error/403.html, static/css/style.css, static/js/app.js' },
];

export const SpringBootGuide: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-[#0F294A] mb-2">
          Spring Boot, Thymeleaf &amp; MySQL Project Deliverable
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          The complete Java 17 Maven codebase is generated in the project root (<code className="font-mono-num text-xs bg-slate-100 px-1.5 py-0.5 rounded">pom.xml</code>, <code className="font-mono-num text-xs bg-slate-100 px-1.5 py-0.5 rounded">sql/schema.sql</code>, and <code className="font-mono-num text-xs bg-slate-100 px-1.5 py-0.5 rounded">src/main/java</code> + <code className="font-mono-num text-xs bg-slate-100 px-1.5 py-0.5 rounded">src/main/resources</code>). Because this preview container runs Node/Vite without a JVM or MySQL daemon, use the interactive portals above to test the UI workflows and follow the steps below to run the Spring Boot server locally.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/50">
            <h3 className="font-bold text-[#0F294A] text-sm mb-2">1. Initialize MySQL 8 Database</h3>
            <pre className="text-xs font-mono-num bg-[#091B33] text-slate-100 p-3.5 rounded-lg overflow-x-auto">
{`mysql -u root -p < sql/schema.sql`}
            </pre>
          </div>
          <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/50">
            <h3 className="font-bold text-[#0F294A] text-sm mb-2">2. Run Spring Boot via Maven</h3>
            <pre className="text-xs font-mono-num bg-[#091B33] text-slate-100 p-3.5 rounded-lg overflow-x-auto">
{`export DB_USERNAME=root
export DB_PASSWORD=your_password
mvn clean spring-boot:run`}
            </pre>
          </div>
        </div>

        <h3 className="text-base font-bold text-[#0F294A] mb-3">Generated Architecture Modules</h3>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Module</th>
                <th className="py-2.5 px-4">Generated Artifacts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {PROJECT_MODULES.map((mod) => (
                <tr key={mod.layer}>
                  <td className="py-3 px-4 font-semibold text-[#0F294A] whitespace-nowrap">{mod.layer}</td>
                  <td className="py-3 px-4 font-mono-num text-xs text-slate-600">{mod.files}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
