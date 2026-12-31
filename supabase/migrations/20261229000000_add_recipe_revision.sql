BEGIN;

ALTER TABLE public.recipes
ADD COLUMN revision bigint NOT NULL DEFAULT 1
CHECK (revision >= 1);

CREATE FUNCTION public.set_recipe_revision()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.revision := 1;
    ELSE
        NEW.revision := OLD.revision + 1;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER set_recipe_revision
BEFORE INSERT OR UPDATE ON public.recipes
FOR EACH ROW
EXECUTE FUNCTION public.set_recipe_revision();

COMMIT;