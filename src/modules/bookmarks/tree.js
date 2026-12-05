export const LOOSE_BOOKMARKS_ID = "orbita:loose-bookmarks";

export function isFolder(node) {
  return Array.isArray(node?.children);
}

function technicalContainers(tree) {
  return (tree || []).flatMap(root => root?.children || []);
}

export function getRootFolders(tree) {
  return technicalContainers(tree).flatMap(container =>
    (container.children || []).filter(isFolder)
  );
}

export function getLooseBookmarks(tree) {
  return technicalContainers(tree).flatMap(container =>
    (container.children || []).filter(node => !isFolder(node) && node?.url)
  );
}

export function indexFolderTree(tree) {
  const folders = new Map();
  const parents = new Map();
  const stack = [];
  for (const container of technicalContainers(tree)) {
    for (const node of [...(container.children || [])].reverse()) stack.push({ node, parent: null });
  }
  while (stack.length) {
    const { node, parent } = stack.pop();
    if (!isFolder(node)) continue;
    folders.set(node.id, node);
    if (parent !== null) parents.set(node.id, parent);
    for (const child of [...node.children].reverse()) stack.push({ node: child, parent: node.id });
  }
  return { folders, parents };
}

export function getFolderPath(folderId, folders, parents) {
  const path = [];
  const visited = new Set();
  let id = folderId;
  while (id && folders.has(id) && !visited.has(id)) {
    visited.add(id);
    path.unshift(folders.get(id));
    id = parents.get(id);
  }
  return path;
}

export function getDirectBookmarks(folder) {
  return (folder?.children || []).filter(node => !isFolder(node) && node?.url);
}

export function chooseValidCategory(requestedId, tree) {
  const roots = getRootFolders(tree);
  const loose = getLooseBookmarks(tree);
  const { folders } = indexFolderTree(tree);
  if (requestedId === LOOSE_BOOKMARKS_ID && loose.length) return requestedId;
  if (requestedId !== null && folders.has(requestedId)) return requestedId;
  return roots[0]?.id ?? (loose.length ? LOOSE_BOOKMARKS_ID : null);
}

export function getCategoryBookmarks(categoryId, tree, folders) {
  if (categoryId === LOOSE_BOOKMARKS_ID) return getLooseBookmarks(tree);
  return getDirectBookmarks(folders.get(categoryId));
}
