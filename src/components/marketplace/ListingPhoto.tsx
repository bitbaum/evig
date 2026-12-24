'use client';

import { useParams } from 'next/navigation';
import { ViewTransition, type ReactNode } from 'react';
import { ListingImage } from './ListingImage';

interface Leaving {
  id: string;
  title: string;
  photo: string | null;
}

/** The listing someone just opened, so its page can start with the photo they saw. */
let leaving: Leaving | undefined;
export const rememberListing = (listing: Leaving) => {
  leaving = listing;
};

/** Marks a listing's photo: on the way to its page it grows into place. */
export function ListingPhoto({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={`listing-${id}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

/** A listing's page while it loads: the photo and the name are already known. */
export function ListingArriving() {
  const { id } = useParams<{ id: string }>();
  const known = leaving?.id === id ? leaving : undefined;
  return (
    <div className="ui-public-column py-6" aria-busy="true">
      <div className="mb-6 h-5" />
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <ListingPhoto id={id}>
          <div className="aspect-square overflow-hidden rounded-3xl bg-surface-raised">
            {known?.photo && (
              <ListingImage
                src={known.photo}
                alt=""
                className="object-contain p-[6%] mix-blend-multiply"
              />
            )}
          </div>
        </ListingPhoto>
        <p className="font-display text-2xl text-text-primary">{known?.title}</p>
      </div>
    </div>
  );
}
