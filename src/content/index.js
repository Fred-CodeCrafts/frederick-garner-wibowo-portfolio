import site from "./site.json";
import home from "./pages/home.json";
import about from "./pages/about.json";
import work from "./pages/work.json";
import contact from "./pages/contact.json";
import notFound from "./pages/404.json";

const projectModules = import.meta.glob("./projects/*.json", {
  eager: true,
  import: "default",
});

export const projects = Object.values(projectModules).sort((a, b) => a.order - b.order);
export const pages = { home, about, work, contact, notFound };
export const siteContent = site;

export function getPageName(pathname) {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const project = projects.find(({ href }) => href === normalizedPath);
  if (project) return project.title;

  const page = site.navigation.find(({ href }) => href === normalizedPath);
  if (!page) return pages.notFound.transitionLabel;
  return page.title === "home"
    ? "Home"
    : `${page.title[0].toUpperCase()}${page.title.slice(1)}`;
}
