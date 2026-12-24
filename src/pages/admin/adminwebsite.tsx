import { FormField } from "@/components/form-field";
import { SettingForm } from "@/components/panel/SettingForm";
import { PageHeader, QueryView, SwitchRow } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSettings } from "@/hooks/use-panel";

const STORE = { name: "", address: "", phone: "", phone2: "", phone3: "", email: "", hours: "", whatsapp: "", map_embed: "", about_text: "" };
const SEO = { title: "", description: "", keywords: "" };
const HERO = { headline: "", subheadline: "", cta_text: "", cta_link: "" };
const ANNOUNCEMENT = { text: "", visible: false, link: "" };

export default function AdminWebsite() {
  const { query, get } = useSettings();
  const count = (text: string, max: number) => `${text.length} of about ${max} characters`;
  return (
    <>
      <PageHeader title="Website" intro="The words and contact details shoppers see. Anything left empty uses the site's built-in text." />
      <QueryView queries={[query]}>
        <div className="max-w-4xl space-y-4 lg:space-y-6">
          <SettingForm settingKey="store_info" title="Shop details" intro="Used in the footer, on the contact page and on invoices." initial={{ ...STORE, ...get("store_info", {}) }}>
            {(v, set) => (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Shop name"><Input value={v.name} onChange={(e) => set({ name: e.target.value })} /></FormField>
                <FormField label="Email"><Input type="email" value={v.email} onChange={(e) => set({ email: e.target.value })} /></FormField>
                <FormField label="Main phone"><Input type="tel" value={v.phone} onChange={(e) => set({ phone: e.target.value })} /></FormField>
                <FormField label="Second phone" optional><Input type="tel" value={v.phone2} onChange={(e) => set({ phone2: e.target.value })} /></FormField>
                <FormField label="Support phone" optional hint="Used for repairs and customer support."><Input type="tel" value={v.phone3} onChange={(e) => set({ phone3: e.target.value })} /></FormField>
                <FormField label="WhatsApp number"><Input type="tel" value={v.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} /></FormField>
                <FormField label="Opening hours" className="sm:col-span-2"><Input value={v.hours} onChange={(e) => set({ hours: e.target.value })} /></FormField>
                <FormField label="Address" className="sm:col-span-2"><Textarea rows={2} value={v.address} onChange={(e) => set({ address: e.target.value })} /></FormField>
                <FormField label="About the shop" optional className="sm:col-span-2" hint="Shown on the About page."><Textarea rows={4} value={v.about_text} onChange={(e) => set({ about_text: e.target.value })} /></FormField>
                <FormField label="Google Maps embed link" optional className="sm:col-span-2" hint="In Google Maps, choose Share, then Embed a map. Left empty, we look up the address above."><Input value={v.map_embed} onChange={(e) => set({ map_embed: e.target.value })} /></FormField>
              </div>
            )}
          </SettingForm>
          <SettingForm settingKey="announcement_config" title="Announcement" intro="A thin bar at the top of every page." initial={{ ...ANNOUNCEMENT, ...get("announcement_config", {}) }}>
            {(v, set) => (
              <>
                <SwitchRow label="Show the bar" checked={v.visible} onChange={(visible) => set({ visible })} />
                <FormField label="Text" error={v.visible && !v.text.trim() ? "The bar stays hidden until you write something." : undefined}><Input value={v.text} onChange={(e) => set({ text: e.target.value })} /></FormField>
                <FormField label="Link" optional hint="For example /category/laptops"><Input value={v.link} onChange={(e) => set({ link: e.target.value })} /></FormField>
              </>
            )}
          </SettingForm>
          <SettingForm settingKey="hero_config" title="Home page heading" intro="The first thing people read on the home page." initial={{ ...HERO, ...get("hero_config", {}) }}>
            {(v, set) => (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Heading" optional className="sm:col-span-2" hint="Keep it under about 8 words; it's set very large."><Input value={v.headline} onChange={(e) => set({ headline: e.target.value })} /></FormField>
                <FormField label="Text under it" optional className="sm:col-span-2"><Textarea rows={2} value={v.subheadline} onChange={(e) => set({ subheadline: e.target.value })} /></FormField>
                <FormField label="Button text" optional><Input value={v.cta_text} onChange={(e) => set({ cta_text: e.target.value })} /></FormField>
                <FormField label="Button link" optional><Input value={v.cta_link} onChange={(e) => set({ cta_link: e.target.value })} /></FormField>
              </div>
            )}
          </SettingForm>
          <SettingForm settingKey="seo_config" title="Google search listing" intro="How the home page appears in search results." initial={{ ...SEO, ...get("seo_config", {}) }}>
            {(v, set) => (
              <>
                <FormField label="Title" hint={count(v.title, 60)}><Input value={v.title} onChange={(e) => set({ title: e.target.value })} /></FormField>
                <FormField label="Description" hint={count(v.description, 160)}><Textarea rows={3} value={v.description} onChange={(e) => set({ description: e.target.value })} /></FormField>
                <FormField label="Keywords" optional hint="Separate them with commas."><Input value={v.keywords} onChange={(e) => set({ keywords: e.target.value })} /></FormField>
              </>
            )}
          </SettingForm>
        </div>
      </QueryView>
    </>
  );
}
