/** A short name of the browser and system from its user-agent line, e.g. "Chrome, Windows". */
export function device(agent: string | null | undefined) {
  if (!agent) return "—";
  const os = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android" : /Windows/.test(agent) ? "Windows" : /Mac OS X/.test(agent) ? "Mac" : /Linux/.test(agent) ? "Linux" : "";
  const browser = /YaBrowser/.test(agent) ? "Яндекс Браузер" : /Edg\//.test(agent) ? "Edge" : /OPR\//.test(agent) ? "Opera" : /Firefox\//.test(agent) ? "Firefox" : /Chrome\//.test(agent) ? "Chrome" : /Safari\//.test(agent) ? "Safari" : "";
  return [browser, os].filter(Boolean).join(", ") || agent.slice(0, 40);
}
