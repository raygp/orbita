export const LOOSE_BOOKMARKS_ID = "orbita:loose-bookmarks";

export function isFolder(node) {
  return Array.isArray(node?.children);
}

function* technicalContainers(tree) {
  for (const root of tree || []) {
    for (const container of root?.children || []) yield container;
  }
}

export function getRootFolders(tree) {
  const folders = [];
  for (const container of technicalContainers(tree)) {
    for (const node of container.children || []) if (isFolder(node)) folders.push(node);
  }
  return folders;
}

export function getLooseBookmarks(tree) {
  const bookmarks = [];
  for (const container of technicalContainers(tree)) {
    for (const node of container.children || []) {
      if (!isFolder(node) && node?.url) bookmarks.push(node);
    }
  }
  return bookmarks;
}

export function indexFolderTree(tree) {
  const folders = new Map();
  const parents = new Map();
  const stack = [];
  for (const container of technicalContainers(tree)) {
    const children = container.children || [];
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push({ node: children[index], parent: null });
    }
  }
  while (stack.length) {
    const { node, parent } = stack.pop();
    if (!isFolder(node)) continue;
    folders.set(node.id, node);
    if (parent !== null) parents.set(node.id, parent);
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      stack.push({ node: node.children[index], parent: node.id });
    }
  }
  return { folders, parents };
}

export function getFolderPath(folderId, folders, parents) {
  const path = [];
  const visited = new Set();
  let id = folderId;
  while (id && folders.has(id) && !visited.has(id)) {
    visited.add(id);
    path.push(folders.get(id));
    id = parents.get(id);
  }
  return path.reverse();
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
