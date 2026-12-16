// Copies the brand icons of @terracore/ui into public/, where the site serves them at the root.
import { copyBrand } from '@terracore/ui/brands/copy';

copyBrand(new URL('../public/', import.meta.url));
