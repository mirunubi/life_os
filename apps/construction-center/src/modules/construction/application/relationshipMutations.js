import { createRelationship as createRelationshipModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";

const RELATIONSHIP_TYPES = ["contains", "depends_on", "blocks", "related_to"];

export function createRelationshipMutations(store) {
  function createRelationship(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const source = parseObjectReference(input.sourceObject, input.sourceType, input.sourceId);
      const target = parseObjectReference(input.targetObject, input.targetType, input.targetId);
      const relationship = createRelationshipModel({
        id: input.id || createId("relationship"),
        sourceType: source.type,
        sourceId: source.id,
        targetType: target.type,
        targetId: target.id,
        relationType: normalizeRelationshipType(input.relationType),
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      });

      if (!relationship.sourceId || !relationship.targetId) {
        return draft;
      }

      draft.relationships = Array.isArray(draft.relationships) ? draft.relationships : [];
      draft.relationships.push(relationship);
      appendEvent(draft, {
        type: "RELATIONSHIP_CREATED",
        targetType: "RELATIONSHIP",
        targetId: relationship.id,
        newState: relationship.status,
        note: traceNote("Created relationship", relationship),
        occurredAt: now,
      });
    });
  }

  function deleteRelationship(relationshipId) {
    return store.update((draft) => {
      const relationship = (draft.relationships || []).find((item) => item.id === relationshipId);
      if (!relationship || relationship.status === "DELETED") return draft;

      const now = new Date().toISOString();
      relationship.status = "DELETED";
      relationship.updatedAt = now;
      appendEvent(draft, {
        type: "RELATIONSHIP_DELETED",
        targetType: "RELATIONSHIP",
        targetId: relationship.id,
        previousState: "ACTIVE",
        newState: "DELETED",
        note: traceNote("Deleted relationship", relationship),
        occurredAt: now,
      });
    });
  }

  return {
    createRelationship,
    deleteRelationship,
  };
}

export function getRelationshipTypes() {
  return [...RELATIONSHIP_TYPES];
}

function normalizeType(value) {
  const type = String(value ?? "").trim().toLowerCase();
  return type === "project" || type === "task" ? type : "task";
}

function normalizeRelationshipType(value) {
  const type = String(value ?? "").trim().toLowerCase();
  return RELATIONSHIP_TYPES.includes(type) ? type : "related_to";
}

function parseObjectReference(combined, fallbackType, fallbackId) {
  const text = String(combined ?? "").trim();
  if (text.includes(":")) {
    const [type, ...idParts] = text.split(":");
    return {
      type: normalizeType(type),
      id: textOrDefault(idParts.join(":"), ""),
    };
  }

  return {
    type: normalizeType(fallbackType),
    id: textOrDefault(fallbackId, ""),
  };
}

function textOrDefault(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function traceNote(prefix, relationship) {
  return `${prefix}: ${relationship.sourceType}:${relationship.sourceId} ${relationship.relationType} ${relationship.targetType}:${relationship.targetId}`;
}
