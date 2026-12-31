import { supabase } from "./lib/supabase";
import {
  setRecipePhotoCacheUser,
  getRecipePhotoCacheGeneration,
  isRecipePhotoCacheContextCurrent,
  type RecipeAuthContext,
} from "./lib/recipePhotoUrlCache";
import {
  deleteRecipeFromSupabase,
  loadRecipesFromSupabase,
  saveRecipeToSupabase,
  mergeLoadedRecipes,
} from "./lib/recipesRepository";
import Login from "./pages/Login";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Route, Routes, useParams } from "react-router-dom";
import RecipeScrollManager from "./features/recipes/components/RecipeScrollManager";

import Home from "./pages/Home";
import Recipes from "./pages/Recipes";
import NewRecipe from "./pages/NewRecipe";
import RecipeDetail from "./pages/RecipeDetail";
import ProjectsShell, { type ProjectsLoadState } from "./pages/ProjectsShell";
import type { Project, ProjectPdfPattern } from "./domain/Project";
import { createProject, loadProjects, updateProject } from "./lib/projectsRepository";
import { attachProjectPdf, changeProjectCounter as saveProjectCounter, changeProjectPdfPage, createProjectWriteQueue, deleteProjectWithPattern, removeProjectPdf } from "./lib/projectPatternActions";

import type { Recipe } from "./domain/Recipe";
import {
  getRecipePhotoStoragePaths,
} from "./lib/recipePhotosRepository";

function RecipeRoute({ children }: { children: React.ReactNode }) {
  const { recipeId } = useParams();
  return <Fragment key={recipeId}>{children}</Fragment>;
}

export default function App() {

  const [isAuthenticated, setIsAuthenticated] =
  useState<boolean | null>(null);
  const [projectsUserId, setProjectsUserId] = useState<string | null>(null);
  const [recipeSessionGeneration, setRecipeSessionGeneration] =
  useState(0);
  const recipeSessionRef = useRef({
  userId: null as string | null,
  generation: 0,
});

function syncRecipeSession(userId: string | null) {
  if (recipeSessionRef.current.userId === userId) {
    return;
  }

  recipeSessionRef.current = {
    userId,
    generation: getRecipePhotoCacheGeneration(),
  };

  setRecipeSessionGeneration(recipeSessionRef.current.generation);
  setRecipes([]);
  setHasLoadedRecipes(false);
}

function assertRecipeSession(
  session: typeof recipeSessionRef.current,
): RecipeAuthContext {
 if (
  !session.userId ||
  recipeSessionRef.current !== session ||
  session.userId !== projectsUserId ||
  session.generation !== recipeSessionGeneration
) {
    throw new Error("Sessione cambiata.");
  }

  return { userId: session.userId, generation: session.generation };
}

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoadState, setProjectsLoadState] = useState<ProjectsLoadState>("idle");
  const [projectsLoadAttempt, setProjectsLoadAttempt] = useState(0);
  const projectsRef = useRef<Project[]>([]);
  const projectScope = `${projectsUserId}:${projectsLoadAttempt}`;
  const projectScopeRef = useRef(projectScope);
  projectScopeRef.current = projectScope;
  function publishProjects(next: Project[]) { projectsRef.current = next; setProjects(next); }
  const enqueueProject = useMemo(() => createProjectWriteQueue(
    id => projectScopeRef.current === projectScope ? projectsRef.current.find(project => project.id === id) : undefined,
    (id, saved) => {
      if (projectScopeRef.current !== projectScope) return;
      const next = saved ? projectsRef.current.map(project => project.id === id ? saved : project) : projectsRef.current.filter(project => project.id !== id);
      projectsRef.current = next;
      setProjects(next);
    },
  ), [projectScope]);

  async function addProject(project: Project) {
    const saved = await createProject(project);
    if (projectScopeRef.current !== projectScope) throw new Error("Sessione cambiata.");
    publishProjects([saved, ...projectsRef.current.filter((entry) => entry.id !== saved.id)]);
  }

  async function changeProjectCounter(id: string, delta: number) {
    await enqueueProject(id, current => saveProjectCounter(current, delta));
  }
  async function changeProjectPage(id: string, fileId: string, page: number) {
    await enqueueProject(id, current => changeProjectPdfPage(current, fileId, page));
  }
  async function updateProjectDetails(
  id: string,
  details: Pick<Project, "title" | "startedAt">,
) {
  await enqueueProject(id, async current => ({
    project: await updateProject({
      ...current,
      ...details,
    }),
  }));
}
  function attachPdf(id: string, pattern: ProjectPdfPattern, file: File) {
    return enqueueProject(id, current => attachProjectPdf(current, pattern, file));
  }
  function removePdf(id: string) { return enqueueProject(id, removeProjectPdf); }
  function removeProject(id: string) {
    return enqueueProject(id, async current => ({ project: null, warning: await deleteProjectWithPattern(current) }));
  }
  async function reloadProjects() {
    const settled = enqueueProject.close();
    setProjectsLoadState("loading");
    await settled;
    if (projectScopeRef.current === projectScope) setProjectsLoadAttempt(attempt => attempt + 1);
  }

  useEffect(() => {
  let disposed = false;
  let receivedAuthEvent = false;
  async function checkSession() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (disposed || receivedAuthEvent) return;

setRecipePhotoCacheUser(session?.user.id ?? null);
syncRecipeSession(session?.user.id ?? null);

setIsAuthenticated(Boolean(session));
setProjectsUserId(session?.user.id ?? null);
  }

  checkSession();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      if (disposed) return;
receivedAuthEvent = true;

setRecipePhotoCacheUser(session?.user.id ?? null);
syncRecipeSession(session?.user.id ?? null);

setIsAuthenticated(Boolean(session));
setProjectsUserId(session?.user.id ?? null);
    },
  );

  return () => {
    disposed = true;
    subscription.unsubscribe();
  };
}, []);

  useEffect(() => {
    let cancelled = false;
    publishProjects([]);
    if (!projectsUserId) {
      setProjectsLoadState("idle");
      return;
    }
    setProjectsLoadState("loading");
    loadProjects().then((loaded) => {
      if (cancelled) return;
      publishProjects(loaded);
      setProjectsLoadState("ready");
    }).catch((error: unknown) => {
      if (cancelled) return;
      console.error("Errore nel caricamento dei progetti da Supabase:", error);
      setProjectsLoadState("error");
    });
    return () => { cancelled = true; };
  }, [projectsUserId, projectsLoadAttempt]);

  const [recipes, setRecipes] =
  useState<Recipe[]>([]);

  const [hasLoadedRecipes, setHasLoadedRecipes] =
  useState(false);

  const recipeSession = recipeSessionRef.current;
  const photoAuthContext = useMemo(() => ({
    userId: recipeSession.userId ?? "",
    generation: recipeSession.generation,
  }), [recipeSession]);

  useEffect(() => {
  let cancelled = false;
  const recipeSession = recipeSessionRef.current;

  function isCurrentSession() {
    return (
      !cancelled &&
      recipeSessionRef.current === recipeSession
    );
  }

  async function loadCloudRecipes() {
    if (
  !projectsUserId ||
  recipeSession.userId !== projectsUserId ||
  recipeSession.generation !== recipeSessionGeneration ||
  !isCurrentSession()
) {
  return;
}

    try {
      const cloudRecipes = await loadRecipesFromSupabase(
        { userId: projectsUserId, generation: recipeSession.generation },
        supabase,
      );

      if (!isCurrentSession()) return;

      setRecipes(current => mergeLoadedRecipes(current, cloudRecipes));
    } catch (error) {
      if (!isCurrentSession()) return;

      console.error(
        "Errore nel caricamento delle ricette da Supabase:",
        error,
      );
    } finally {
      if (isCurrentSession()) {
        setHasLoadedRecipes(true);
      }
    }
  }

  loadCloudRecipes();

  return () => {
    cancelled = true;
  };
}, [projectsUserId, recipeSessionGeneration]);


  async function addRecipe(recipe: Recipe): Promise<void> {
  const context = assertRecipeSession(recipeSession);
  const createdAt = await saveRecipeToSupabase(recipe, context, supabase);

  assertRecipeSession(recipeSession);

  setRecipes((currentRecipes) => [
    { ...recipe, createdAt },
    ...currentRecipes.filter(current => current.id !== recipe.id),
  ]);
}

async function updateRecipe(updatedRecipe: Recipe): Promise<void> {

  try {
    const context = assertRecipeSession(recipeSession);

    const createdAt = await saveRecipeToSupabase(updatedRecipe, context, supabase);

    assertRecipeSession(recipeSession);

    setRecipes((currentRecipes) =>
      currentRecipes.map((recipe) =>
        recipe.id === updatedRecipe.id
          ? { ...updatedRecipe, createdAt }
          : recipe,
      ),
    );
  } catch (error) {
    console.error(
      "Errore nell'aggiornamento della ricetta su Supabase:",
      error,
    );

    throw error;
  }
}

async function detachRecipeVariant(variant: Recipe): Promise<void> {
  await updateRecipe({ ...variant, parentRecipeId: undefined });
}

async function deleteRecipe(recipe: Recipe): Promise<void> {
  const storagePaths = getRecipePhotoStoragePaths(recipe);
  const context = assertRecipeSession(recipeSession);
  await deleteRecipeFromSupabase(recipe, context, supabase);
  assertRecipeSession(recipeSession);

  setRecipes((currentRecipes) =>
    currentRecipes.filter((currentRecipe) => currentRecipe.id !== recipe.id),
  );

  if (storagePaths.length > 0) {
  console.info(
    "Recipe eliminata; fotografie conservate per una futura pulizia sicura dello Storage.",
    { recipeId: recipe.id, storagePaths },
  );
}

}

if (isAuthenticated === null) {
  return null;
}

if (!isAuthenticated) {
  return (
    <Login
      onLogin={() => setIsAuthenticated(true)}
    />
  );
}

if (
  !recipeSession.userId ||
  recipeSession.userId !== projectsUserId ||
  recipeSession.generation !== recipeSessionGeneration
) {
  return null;
}

if (
  !isRecipePhotoCacheContextCurrent(
    photoAuthContext.userId,
    photoAuthContext.generation,
  )
) {
  return null;
}

    return (
    <>
      <RecipeScrollManager />
      <Routes>
      {([ ["/projects", "list"], ["/projects/new", "new"], ["/projects/:id", "detail"], ["/projects/:id/edit", "edit"] ] as const).map(([path, mode]) => (
        <Route key={path} path={path} element={<ProjectsShell key={`${projectScope}:${mode}`} mode={mode} projects={projects} loadState={projectsLoadState} onCreate={addProject} onUpdate={updateProjectDetails} onCounterChange={changeProjectCounter} onPageChange={changeProjectPage} onAttachPdf={attachPdf} onRemovePdf={removePdf} onDeleteProject={removeProject} onRetry={() => void reloadProjects()} />} />
      ))}
      <Route
  path="/"
  element={<Home />}
/>

      <Route
  path="/recipes"
  element={
    <Recipes
  key={`recipes:${recipeSessionGeneration}`}
  photoAuthContext={photoAuthContext}
  recipes={recipes}
  onUpdate={updateRecipe}
/>
  }
/>

      <Route
  path="/recipes/new"
  element={
    <NewRecipe
      key={`recipe-new:${recipeSessionGeneration}`}
      photoAuthContext={photoAuthContext}
      isLoading={!hasLoadedRecipes}
      onSave={addRecipe}
      recipes={recipes}
    />
  }
/>

      <Route
  path="/recipes/:recipeId/variant"
  element={
    <RecipeRoute>
    <NewRecipe
      key={`recipe-variant:${recipeSessionGeneration}`}
      photoAuthContext={photoAuthContext}
      isLoading={!hasLoadedRecipes}
      onSave={addRecipe}
      recipes={recipes}
    />
    </RecipeRoute>
  }
/>

<Route
  path="/recipes/:recipeId/edit"
  element={
    <RecipeRoute>
    <NewRecipe
      key={`recipe-edit:${recipeSessionGeneration}`}
      photoAuthContext={photoAuthContext}
      isLoading={!hasLoadedRecipes}
      onSave={addRecipe}
      recipes={recipes}
      onUpdate={updateRecipe}
    />
    </RecipeRoute>
  }
/>

      <Route
  path="/recipes/:recipeId"
  element={
    <RecipeRoute>
    <RecipeDetail
    key={`recipe-detail:${recipeSessionGeneration}`}
    photoAuthContext={photoAuthContext}
  recipes={recipes}
  isLoading={!hasLoadedRecipes}
  onUpdate={updateRecipe}
  onDetachVariant={detachRecipeVariant}
  onDelete={deleteRecipe}
/>
    </RecipeRoute>
  }
/>
          </Routes>
    </>
  );
}
