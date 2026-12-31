import type * as THREE from "three";
import type { SymbolId } from "./content";
import { createArtifact } from "../visual/artFactory";
// Same public factory contract; all seven book symbols stay intact.
export function createSymbol(id: SymbolId, _color: THREE.ColorRepresentation): THREE.Group {
  return createArtifact(id);
}
