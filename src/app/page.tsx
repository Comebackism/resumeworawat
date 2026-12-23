import { ServiceLogbook } from "@/components/book/ServiceLogbook";

export default function Home() {
  return (
    <ServiceLogbook
      footer={
        <footer className="site-footer">
          <span>© 2026 Worawat Boonrueng · Service Record</span>
        </footer>
      }
    />
  );
}
