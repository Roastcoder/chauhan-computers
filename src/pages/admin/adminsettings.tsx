import { FormField } from "@/components/form-field";
import { SettingForm } from "@/components/panel/SettingForm";
import { PageHeader, QueryView, SwitchRow } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/use-panel";

const LOYALTY = { points_per_100_rupees: 1, point_value_rupees: 1, enabled: true };
const FLAGS = { whatsapp_button: true, emi_banner: true, newsletter_popup: true, maintenance_mode: false };
const NOT_WIRED = "Your choice is saved, but the server doesn't act on it yet.";

export default function AdminSettings() {
  const { query, get } = useSettings();
  return (
    <>
      <PageHeader title="Settings" intro="Shop details, opening hours and the announcement bar are on the Website page." />
      <QueryView queries={[query]}>
        <div className="max-w-4xl space-y-4 lg:space-y-6">
          <SettingForm settingKey="inventory_config" title="Low stock" intro="When to flag a product as running low on the dashboard and the Products page." initial={{ low_stock_threshold: 5, ...get("inventory_config", {}) }}>
            {(v, set) => (
              <FormField label="Warn me at this many or fewer" className="max-w-xs">
                <Input type="number" min={0} step={1} required value={Number.isNaN(v.low_stock_threshold) ? "" : v.low_stock_threshold} onChange={(e) => set({ low_stock_threshold: e.target.valueAsNumber })} />
              </FormField>
            )}
          </SettingForm>
          <SettingForm settingKey="razorpay_config" title="Razorpay" intro="Keys for taking payments at checkout. Saving wrong keys stops every payment, so place a test order afterwards." initial={{ key_id: "", key_secret: "", ...get("razorpay_config", {}) }}>
            {(v, set) => (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Key ID" hint="Starts with rzp_live_ or rzp_test_"><Input autoComplete="off" spellCheck={false} value={v.key_id} onChange={(e) => set({ key_id: e.target.value.trim() })} /></FormField>
                <FormField label="Key secret"><Input type="password" autoComplete="new-password" value={v.key_secret} onChange={(e) => set({ key_secret: e.target.value.trim() })} /></FormField>
              </div>
            )}
          </SettingForm>
          <SettingForm settingKey="loyalty_config" title="Reward points" intro={`Customers earn 1 point for every ₹100 paid. ${NOT_WIRED}`} initial={{ ...LOYALTY, ...get("loyalty_config", {}) }}>
            {(v, set) => (
              <>
                <SwitchRow label="Reward points" checked={v.enabled} onChange={(enabled) => set({ enabled })} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Points for every ₹100"><Input type="number" min={0} required value={Number.isNaN(v.points_per_100_rupees) ? "" : v.points_per_100_rupees} onChange={(e) => set({ points_per_100_rupees: e.target.valueAsNumber })} /></FormField>
                  <FormField label="Value of one point (₹)"><Input type="number" min={0} step={0.5} required value={Number.isNaN(v.point_value_rupees) ? "" : v.point_value_rupees} onChange={(e) => set({ point_value_rupees: e.target.valueAsNumber })} /></FormField>
                </div>
              </>
            )}
          </SettingForm>
          <SettingForm settingKey="auto_assign" title="Lead assignment" intro={NOT_WIRED} initial={{ enabled: false, ...get("auto_assign", {}) }}>
            {(v, set) => <SwitchRow label="Share new leads between telecallers" text="Until this works, assign them on the Leads page." checked={v.enabled} onChange={(enabled) => set({ enabled })} />}
          </SettingForm>
          <SettingForm settingKey="site_flags" title="Website extras" intro={NOT_WIRED} initial={{ ...FLAGS, ...get("site_flags", {}) }}>
            {(v, set) => (
              <div className="divide-y">
                <SwitchRow label="WhatsApp button" checked={v.whatsapp_button} onChange={(whatsapp_button) => set({ whatsapp_button })} />
                <SwitchRow label="EMI banner" checked={v.emi_banner} onChange={(emi_banner) => set({ emi_banner })} />
                <SwitchRow label="Newsletter pop-up" checked={v.newsletter_popup} onChange={(newsletter_popup) => set({ newsletter_popup })} />
                <SwitchRow label="Maintenance mode" text="This does not close the shop." checked={v.maintenance_mode} onChange={(maintenance_mode) => set({ maintenance_mode })} />
              </div>
            )}
          </SettingForm>
        </div>
      </QueryView>
    </>
  );
}
