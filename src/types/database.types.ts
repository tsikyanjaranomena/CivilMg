export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      adresses: {
        Row: {
          commune_id: string;
          created_at: string;
          creneaux_disponibilite: string | null;
          district: string;
          fokontany: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          lot_numero: string | null;
          points_de_repere: string;
          profile_id: string;
          quartier: string | null;
          region: string;
          telephone_sur_place: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          commune_id: string;
          created_at?: string;
          creneaux_disponibilite?: string | null;
          district: string;
          fokontany: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          lot_numero?: string | null;
          points_de_repere: string;
          profile_id: string;
          quartier?: string | null;
          region: string;
          telephone_sur_place: string;
          updated_at?: string;
        };
        Update: {
          commune_id?: string;
          created_at?: string;
          creneaux_disponibilite?: string | null;
          district?: string;
          fokontany?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          lot_numero?: string | null;
          points_de_repere?: string;
          profile_id?: string;
          quartier?: string | null;
          region?: string;
          telephone_sur_place?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "adresses_commune_id_fkey";
            columns: ["commune_id"];
            isOneToOne: false;
            referencedRelation: "communes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "adresses_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      communes: {
        Row: {
          code: string;
          created_at: string;
          district: string;
          id: string;
          nom: string;
          region: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          district: string;
          id?: string;
          nom: string;
          region: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          district?: string;
          id?: string;
          nom?: string;
          region?: string;
        };
        Relationships: [];
      };
      delais_standards: {
        Row: {
          jours_ouvrables: number;
          type_acte: Database["public"]["Enums"]["type_acte"];
        };
        ComputedFields: never;
        Insert: {
          jours_ouvrables: number;
          type_acte: Database["public"]["Enums"]["type_acte"];
        };
        Update: {
          jours_ouvrables?: number;
          type_acte?: Database["public"]["Enums"]["type_acte"];
        };
        Relationships: [];
      };
      demandes: {
        Row: {
          adresse_id: string | null;
          commune_id: string;
          created_at: string;
          date_cloture: string | null;
          date_echeance_estimee: string | null;
          deleted_at: string | null;
          demandeur_id: string;
          id: string;
          montant: number | null;
          motif: string | null;
          nombre_copies: number;
          pour_soi_meme: boolean;
          pris_en_charge_par: string | null;
          reference: string;
          statut: Database["public"]["Enums"]["statut_demande"];
          statut_paiement: Database["public"]["Enums"]["statut_paiement"];
          type_acte: Database["public"]["Enums"]["type_acte"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          adresse_id?: string | null;
          commune_id: string;
          created_at?: string;
          date_cloture?: string | null;
          date_echeance_estimee?: string | null;
          deleted_at?: string | null;
          demandeur_id: string;
          id?: string;
          montant?: number | null;
          motif?: string | null;
          nombre_copies?: number;
          pour_soi_meme?: boolean;
          pris_en_charge_par?: string | null;
          reference?: string;
          statut?: Database["public"]["Enums"]["statut_demande"];
          statut_paiement?: Database["public"]["Enums"]["statut_paiement"];
          type_acte: Database["public"]["Enums"]["type_acte"];
          updated_at?: string;
        };
        Update: {
          adresse_id?: string | null;
          commune_id?: string;
          created_at?: string;
          date_cloture?: string | null;
          date_echeance_estimee?: string | null;
          deleted_at?: string | null;
          demandeur_id?: string;
          id?: string;
          montant?: number | null;
          motif?: string | null;
          nombre_copies?: number;
          pour_soi_meme?: boolean;
          pris_en_charge_par?: string | null;
          reference?: string;
          statut?: Database["public"]["Enums"]["statut_demande"];
          statut_paiement?: Database["public"]["Enums"]["statut_paiement"];
          type_acte?: Database["public"]["Enums"]["type_acte"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "demandes_adresse_id_fkey";
            columns: ["adresse_id"];
            isOneToOne: false;
            referencedRelation: "adresses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demandes_commune_id_fkey";
            columns: ["commune_id"];
            isOneToOne: false;
            referencedRelation: "communes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demandes_demandeur_id_fkey";
            columns: ["demandeur_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demandes_pris_en_charge_par_fkey";
            columns: ["pris_en_charge_par"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      demandes_notes_internes: {
        Row: {
          demande_id: string;
          notes: string;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          demande_id: string;
          notes?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          demande_id?: string;
          notes?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "demandes_notes_internes_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: true;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "demandes_notes_internes_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      demandes_requetes_client: {
        Row: {
          created_at: string;
          demande_id: string;
          id: string;
          message: string | null;
          traitee: boolean;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          demande_id: string;
          id?: string;
          message?: string | null;
          traitee?: boolean;
          type: string;
        };
        Update: {
          created_at?: string;
          demande_id?: string;
          id?: string;
          message?: string | null;
          traitee?: boolean;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "demandes_requetes_client_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: false;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
        ];
      };
      documents: {
        Row: {
          created_at: string;
          demande_id: string;
          fichier_path: string;
          id: string;
          motif_refus: string | null;
          statut_verification: Database["public"]["Enums"]["statut_document"];
          type_piece_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          demande_id: string;
          fichier_path: string;
          id?: string;
          motif_refus?: string | null;
          statut_verification?: Database["public"]["Enums"]["statut_document"];
          type_piece_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          demande_id?: string;
          fichier_path?: string;
          id?: string;
          motif_refus?: string | null;
          statut_verification?: Database["public"]["Enums"]["statut_document"];
          type_piece_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "documents_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: false;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_type_piece_id_fkey";
            columns: ["type_piece_id"];
            isOneToOne: false;
            referencedRelation: "types_pieces";
            referencedColumns: ["id"];
          },
        ];
      };
      historique_statuts: {
        Row: {
          auteur_id: string;
          commentaire_client: string | null;
          created_at: string;
          demande_id: string;
          id: string;
          statut_nouveau: Database["public"]["Enums"]["statut_demande"];
          statut_precedent:
            Database["public"]["Enums"]["statut_demande"] | null;
        };
        ComputedFields: never;
        Insert: {
          auteur_id: string;
          commentaire_client?: string | null;
          created_at?: string;
          demande_id: string;
          id?: string;
          statut_nouveau: Database["public"]["Enums"]["statut_demande"];
          statut_precedent?:
            Database["public"]["Enums"]["statut_demande"] | null;
        };
        Update: {
          auteur_id?: string;
          commentaire_client?: string | null;
          created_at?: string;
          demande_id?: string;
          id?: string;
          statut_nouveau?: Database["public"]["Enums"]["statut_demande"];
          statut_precedent?:
            Database["public"]["Enums"]["statut_demande"] | null;
        };
        Relationships: [
          {
            foreignKeyName: "historique_statuts_auteur_id_fkey";
            columns: ["auteur_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "historique_statuts_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: false;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
        ];
      };
      historique_statuts_internes: {
        Row: {
          commentaire_interne: string;
          historique_id: string;
        };
        ComputedFields: never;
        Insert: {
          commentaire_interne: string;
          historique_id: string;
        };
        Update: {
          commentaire_interne?: string;
          historique_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "historique_statuts_internes_historique_id_fkey";
            columns: ["historique_id"];
            isOneToOne: true;
            referencedRelation: "historique_statuts";
            referencedColumns: ["id"];
          },
        ];
      };
      journal_audit_consultations: {
        Row: {
          action: string;
          created_at: string;
          demande_id: string;
          id: string;
          utilisateur_id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          created_at?: string;
          demande_id: string;
          id?: string;
          utilisateur_id: string;
        };
        Update: {
          action?: string;
          created_at?: string;
          demande_id?: string;
          id?: string;
          utilisateur_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "journal_audit_consultations_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: false;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "journal_audit_consultations_utilisateur_id_fkey";
            columns: ["utilisateur_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      modeles_naissance: {
        Row: {
          created_at: string;
          id: string;
          lieu_naissance: string | null;
          nom: string | null;
          nom_mere: string | null;
          nom_pere: string | null;
          profile_id: string;
          titre: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          lieu_naissance?: string | null;
          nom?: string | null;
          nom_mere?: string | null;
          nom_pere?: string | null;
          profile_id: string;
          titre: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          lieu_naissance?: string | null;
          nom?: string | null;
          nom_mere?: string | null;
          nom_pere?: string | null;
          profile_id?: string;
          titre?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "modeles_naissance_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          canal: Database["public"]["Enums"]["canal_notification"];
          contenu: string;
          created_at: string;
          demande_id: string | null;
          destinataire_id: string;
          id: string;
          lu: boolean;
          titre: string;
        };
        ComputedFields: never;
        Insert: {
          canal?: Database["public"]["Enums"]["canal_notification"];
          contenu: string;
          created_at?: string;
          demande_id?: string | null;
          destinataire_id: string;
          id?: string;
          lu?: boolean;
          titre: string;
        };
        Update: {
          canal?: Database["public"]["Enums"]["canal_notification"];
          contenu?: string;
          created_at?: string;
          demande_id?: string | null;
          destinataire_id?: string;
          id?: string;
          lu?: boolean;
          titre?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: false;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_destinataire_id_fkey";
            columns: ["destinataire_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      parametres: {
        Row: {
          cle: string;
          description: string | null;
          updated_at: string;
          valeur: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          cle: string;
          description?: string | null;
          updated_at?: string;
          valeur: NonNullable<Json>;
        };
        Update: {
          cle?: string;
          description?: string | null;
          updated_at?: string;
          valeur?: NonNullable<Json>;
        };
        Relationships: [];
      };
      personnes_concernees: {
        Row: {
          annee_acte: number | null;
          commune_enregistrement_id: string | null;
          created_at: string;
          date_evenement: string;
          demande_id: string;
          id: string;
          lieu_evenement: string;
          nom: string;
          nom_mere: string | null;
          nom_pere: string | null;
          numero_acte: string | null;
          prenoms: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          annee_acte?: number | null;
          commune_enregistrement_id?: string | null;
          created_at?: string;
          date_evenement: string;
          demande_id: string;
          id?: string;
          lieu_evenement: string;
          nom: string;
          nom_mere?: string | null;
          nom_pere?: string | null;
          numero_acte?: string | null;
          prenoms?: string | null;
          updated_at?: string;
        };
        Update: {
          annee_acte?: number | null;
          commune_enregistrement_id?: string | null;
          created_at?: string;
          date_evenement?: string;
          demande_id?: string;
          id?: string;
          lieu_evenement?: string;
          nom?: string;
          nom_mere?: string | null;
          nom_pere?: string | null;
          numero_acte?: string | null;
          prenoms?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "personnes_concernees_commune_enregistrement_id_fkey";
            columns: ["commune_enregistrement_id"];
            isOneToOne: false;
            referencedRelation: "communes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "personnes_concernees_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: true;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          cin: string | null;
          created_at: string;
          email: string | null;
          expo_push_token: string | null;
          id: string;
          nom: string;
          prenoms: string | null;
          role: Database["public"]["Enums"]["role_utilisateur"];
          statut_compte: Database["public"]["Enums"]["statut_compte"];
          telephone: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          cin?: string | null;
          created_at?: string;
          email?: string | null;
          expo_push_token?: string | null;
          id: string;
          nom?: string;
          prenoms?: string | null;
          role?: Database["public"]["Enums"]["role_utilisateur"];
          statut_compte?: Database["public"]["Enums"]["statut_compte"];
          telephone?: string | null;
          updated_at?: string;
        };
        Update: {
          cin?: string | null;
          created_at?: string;
          email?: string | null;
          expo_push_token?: string | null;
          id?: string;
          nom?: string;
          prenoms?: string | null;
          role?: Database["public"]["Enums"]["role_utilisateur"];
          statut_compte?: Database["public"]["Enums"]["statut_compte"];
          telephone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      tarifs: {
        Row: {
          commune_id: string | null;
          id: string;
          montant: number;
          type_acte: Database["public"]["Enums"]["type_acte"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          commune_id?: string | null;
          id?: string;
          montant: number;
          type_acte: Database["public"]["Enums"]["type_acte"];
          updated_at?: string;
        };
        Update: {
          commune_id?: string | null;
          id?: string;
          montant?: number;
          type_acte?: Database["public"]["Enums"]["type_acte"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tarifs_commune_id_fkey";
            columns: ["commune_id"];
            isOneToOne: false;
            referencedRelation: "communes";
            referencedColumns: ["id"];
          },
        ];
      };
      transitions_autorisees: {
        Row: {
          motif_client_obligatoire: boolean;
          roles: Database["public"]["Enums"]["role_utilisateur"][];
          statut_arrivee: Database["public"]["Enums"]["statut_demande"];
          statut_depart: Database["public"]["Enums"]["statut_demande"];
        };
        ComputedFields: never;
        Insert: {
          motif_client_obligatoire?: boolean;
          roles: Database["public"]["Enums"]["role_utilisateur"][];
          statut_arrivee: Database["public"]["Enums"]["statut_demande"];
          statut_depart: Database["public"]["Enums"]["statut_demande"];
        };
        Update: {
          motif_client_obligatoire?: boolean;
          roles?: Database["public"]["Enums"]["role_utilisateur"][];
          statut_arrivee?: Database["public"]["Enums"]["statut_demande"];
          statut_depart?: Database["public"]["Enums"]["statut_demande"];
        };
        Relationships: [];
      };
      types_pieces: {
        Row: {
          code: string;
          id: string;
          libelle: string;
          obligatoire: boolean;
          ordre: number;
          type_acte: Database["public"]["Enums"]["type_acte"];
        };
        ComputedFields: never;
        Insert: {
          code: string;
          id?: string;
          libelle: string;
          obligatoire?: boolean;
          ordre?: number;
          type_acte: Database["public"]["Enums"]["type_acte"];
        };
        Update: {
          code?: string;
          id?: string;
          libelle?: string;
          obligatoire?: boolean;
          ordre?: number;
          type_acte?: Database["public"]["Enums"]["type_acte"];
        };
        Relationships: [];
      };
      visite_comptes_rendus: {
        Row: {
          compte_rendu: string | null;
          date_recuperation_procuration: string | null;
          motif_echec: string | null;
          procuration_photo_path: string | null;
          procuration_recuperee: boolean;
          updated_at: string;
          verification_concluante: boolean | null;
          visite_id: string;
        };
        ComputedFields: never;
        Insert: {
          compte_rendu?: string | null;
          date_recuperation_procuration?: string | null;
          motif_echec?: string | null;
          procuration_photo_path?: string | null;
          procuration_recuperee?: boolean;
          updated_at?: string;
          verification_concluante?: boolean | null;
          visite_id: string;
        };
        Update: {
          compte_rendu?: string | null;
          date_recuperation_procuration?: string | null;
          motif_echec?: string | null;
          procuration_photo_path?: string | null;
          procuration_recuperee?: boolean;
          updated_at?: string;
          verification_concluante?: boolean | null;
          visite_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "visite_comptes_rendus_visite_id_fkey";
            columns: ["visite_id"];
            isOneToOne: true;
            referencedRelation: "visites";
            referencedColumns: ["id"];
          },
        ];
      };
      visites: {
        Row: {
          created_at: string;
          creneau: string | null;
          date_planifiee: string | null;
          demande_id: string;
          id: string;
          responsable_id: string | null;
          statut: Database["public"]["Enums"]["statut_visite"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          creneau?: string | null;
          date_planifiee?: string | null;
          demande_id: string;
          id?: string;
          responsable_id?: string | null;
          statut?: Database["public"]["Enums"]["statut_visite"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          creneau?: string | null;
          date_planifiee?: string | null;
          demande_id?: string;
          id?: string;
          responsable_id?: string | null;
          statut?: Database["public"]["Enums"]["statut_visite"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "visites_demande_id_fkey";
            columns: ["demande_id"];
            isOneToOne: false;
            referencedRelation: "demandes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "visites_responsable_id_fkey";
            columns: ["responsable_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      adresse_complete: { Args: { p_adresse_id: string }; Returns: boolean };
      ajouter_jours_ouvrables: {
        Args: { p_depart: string; p_jours: number };
        Returns: string;
      };
      changer_statut_demande: {
        Args: {
          p_commentaire_client?: string;
          p_commentaire_interne?: string;
          p_demande_id: string;
          p_nouveau_statut: Database["public"]["Enums"]["statut_demande"];
        };
        Returns: undefined;
      };
      consulter_statut_public: {
        Args: { p_derniers_chiffres_telephone: string; p_reference: string };
        Returns: {
          date_echeance_estimee: string;
          reference: string;
          statut: Database["public"]["Enums"]["statut_demande"];
          type_acte: Database["public"]["Enums"]["type_acte"];
        }[];
      };
      demande_modifiable_client: {
        Args: { p_demande_id: string };
        Returns: boolean;
      };
      est_client: { Args: Record<PropertyKey, never>; Returns: boolean };
      est_responsable: { Args: Record<PropertyKey, never>; Returns: boolean };
      journaliser_consultation: {
        Args: { p_action?: string; p_demande_id: string };
        Returns: undefined;
      };
      role_utilisateur_courant: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["role_utilisateur"];
      };
    };
    Enums: {
      canal_notification: "push" | "sms" | "email" | "in_app";
      role_utilisateur: "client" | "responsable";
      statut_compte: "actif" | "suspendu";
      statut_demande:
        | "BROUILLON"
        | "SOUMIS"
        | "PIECES_A_COMPLETER"
        | "VISITE_PLANIFIEE"
        | "VISITE_A_REPLANIFIER"
        | "EN_TRAITEMENT"
        | "EN_VALIDATION"
        | "PRET"
        | "LIVRE"
        | "REJETE"
        | "ANNULE";
      statut_document: "en_attente" | "valide" | "refuse";
      statut_paiement: "non_paye" | "acompte_paye" | "paye";
      statut_visite:
        | "a_planifier"
        | "planifiee"
        | "effectuee"
        | "client_absent"
        | "echec"
        | "reportee";
      type_acte: "naissance" | "deces";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      canal_notification: ["push", "sms", "email", "in_app"],
      role_utilisateur: ["client", "responsable"],
      statut_compte: ["actif", "suspendu"],
      statut_demande: [
        "BROUILLON",
        "SOUMIS",
        "PIECES_A_COMPLETER",
        "VISITE_PLANIFIEE",
        "VISITE_A_REPLANIFIER",
        "EN_TRAITEMENT",
        "EN_VALIDATION",
        "PRET",
        "LIVRE",
        "REJETE",
        "ANNULE",
      ],
      statut_document: ["en_attente", "valide", "refuse"],
      statut_paiement: ["non_paye", "acompte_paye", "paye"],
      statut_visite: [
        "a_planifier",
        "planifiee",
        "effectuee",
        "client_absent",
        "echec",
        "reportee",
      ],
      type_acte: ["naissance", "deces"],
    },
  },
} as const;

// Alias conservés pour les imports existants (src/api, src/hooks, src/lib).
// À garder lors d'une régénération : depuis Bash, ou sous PowerShell avec
// `| Out-File -Encoding utf8` (`>` écrit en UTF-16, illisible par TypeScript).
export type RoleUtilisateur = Enums<"role_utilisateur">;
export type TypeActeDb = Enums<"type_acte">;
export type StatutCompte = Enums<"statut_compte">;
export type StatutDemandeDb = Enums<"statut_demande">;
export type StatutVisiteDb = Enums<"statut_visite">;
export type StatutDocumentDb = Enums<"statut_document">;
export type StatutPaiementDb = Enums<"statut_paiement">;
export type CanalNotificationDb = Enums<"canal_notification">;
