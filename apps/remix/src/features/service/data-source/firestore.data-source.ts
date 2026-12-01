import {
  mutateFirestoreDocument,
  queryFireStoreCollectionIds,
  queryFireStoreDocument,
} from "@gs/firebase/firestore";

import type { DataSource } from "./types";

export const firestoreDataSource: DataSource = {
  name: "firestore",
  queryById: (model, id) => queryFireStoreDocument(model, id),
  queryKeys: (model) => queryFireStoreCollectionIds(model),
  mutateById: (model, id, data) => mutateFirestoreDocument(model, id, data),
};
