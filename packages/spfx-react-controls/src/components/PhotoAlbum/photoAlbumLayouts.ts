import { getPhotoAlbumRatio } from './photoAlbumUtils';
import type {
  PhotoAlbumLayoutModel,
  PhotoAlbumPhoto,
  PhotoAlbumRowConstraints,
} from './PhotoAlbum.types';

const ROW_TIEBREAKER_EPSILON = 1.005;
const COLUMN_TIEBREAKER_EPSILON = 1.0001;

function getCommonRowHeight<TPhoto extends PhotoAlbumPhoto>(
  photos: readonly TPhoto[],
  containerWidth: number,
  spacing: number,
  padding: number,
): number {
  const ratios = photos.reduce((sum, photo) => sum + getPhotoAlbumRatio(photo), 0);
  return (containerWidth - (photos.length - 1) * spacing - 2 * padding * photos.length) / ratios;
}

export function computeRowsPhotoAlbumLayout<TPhoto extends PhotoAlbumPhoto>(
  photos: readonly TPhoto[],
  spacing: number,
  padding: number,
  containerWidth: number,
  targetRowHeight: number,
  constraints: PhotoAlbumRowConstraints = {},
): PhotoAlbumLayoutModel<TPhoto> | undefined {
  if (photos.length === 0 || containerWidth <= 0) {
    return { layout: 'rows', spacing, padding, containerWidth, tracks: [] };
  }

  const minRatio = photos.reduce(
    (minimum, photo) => Math.min(minimum, getPhotoAlbumRatio(photo)),
    Number.POSITIVE_INFINITY,
  );
  const minPerRow = Math.max(1, constraints.minPhotos ?? 1);
  const estimatedMaximum =
    Math.round(containerWidth / Math.max(targetRowHeight, 1) / minRatio) + minPerRow + 2;
  const maxPerRow = Math.max(
    minPerRow,
    Math.min(estimatedMaximum, constraints.maxPhotos ?? Number.POSITIVE_INFINITY),
  );
  const ratioSums = new Array<number>(photos.length + 1).fill(0);
  for (let index = 0; index < photos.length; index += 1) {
    ratioSums[index + 1] = ratioSums[index] + getPhotoAlbumRatio(photos[index]);
  }

  const costs = new Array<number>(photos.length + 1).fill(Number.POSITIVE_INFINITY);
  const previous = new Array<number>(photos.length + 1).fill(-1);
  costs[0] = 0;

  for (let end = 1; end <= photos.length; end += 1) {
    for (
      let start = end - minPerRow;
      start >= Math.max(0, end - maxPerRow);
      start -= 1
    ) {
      if (start < 0 || costs[start] === Number.POSITIVE_INFINITY) {
        continue;
      }
      const length = end - start;
      const height =
        (containerWidth - (length - 1) * spacing - 2 * padding * length) /
        (ratioSums[end] - ratioSums[start]);
      if (height <= 0) {
        break;
      }
      const candidate = costs[start] + (height - targetRowHeight) ** 2 * length;
      if (
        costs[end] === Number.POSITIVE_INFINITY ||
        (costs[end] > candidate && costs[end] / candidate > ROW_TIEBREAKER_EPSILON)
      ) {
        costs[end] = candidate;
        previous[end] = start;
      }
    }
  }

  if (costs[photos.length] === Number.POSITIVE_INFINITY) {
    return undefined;
  }

  const path: number[] = [];
  for (let index = photos.length; index !== 0; index = previous[index]) {
    if (index < 0) {
      return undefined;
    }
    path.push(index);
  }
  path.push(0);
  path.reverse();

  return {
    layout: 'rows',
    spacing,
    padding,
    containerWidth,
    tracks: path.slice(1).map((end, trackIndex) => {
      const start = path[trackIndex];
      const row = photos.slice(start, end);
      const height = getCommonRowHeight(row, containerWidth, spacing, padding);
      return {
        photos: row.map((photo, index) => ({
          photo,
          index: start + index,
          width: height * getPhotoAlbumRatio(photo),
          height,
        })),
      };
    }),
  };
}

type ColumnPartitionEntry = readonly [previous: number, cost: number];
type ColumnPartitionCost = (splitPoint: number) => readonly (readonly [next: number, cost: number])[];

function computeColumnPartition(
  cost: ColumnPartitionCost,
  partitions: number,
  items: number,
): readonly number[] | undefined {
  const dynamic: Array<Array<ColumnPartitionEntry | undefined>> = Array.from(
    { length: items + 1 },
    () => [],
  );
  let queue = new Array<boolean>(items + 1).fill(false);
  queue[0] = true;

  for (let partition = 0; partition < partitions; partition += 1) {
    const currentQueue = queue;
    queue = new Array<boolean>(items + 1).fill(false);

    for (let splitPoint = 0; splitPoint <= items; splitPoint += 1) {
      if (!currentQueue[splitPoint]) {
        continue;
      }
      const accumulatedCost = partition > 0 ? dynamic[splitPoint][partition]?.[1] : 0;
      if (accumulatedCost === undefined) {
        continue;
      }

      cost(splitPoint).forEach(([next, itemCost]) => {
        const candidate = accumulatedCost + itemCost;
        const existing = dynamic[next][partition + 1];
        if (
          !existing ||
          (existing[1] > candidate && existing[1] / candidate > COLUMN_TIEBREAKER_EPSILON)
        ) {
          dynamic[next][partition + 1] = [splitPoint, candidate];
        }
        if (partition < partitions - 1 && next !== items) {
          queue[next] = true;
        }
      });
    }
  }

  if (!dynamic[items][partitions]) {
    return undefined;
  }
  const path = [items];
  let item = items;
  for (let partition = partitions; partition > 0; partition -= 1) {
    const entry = dynamic[item][partition];
    if (!entry) {
      return undefined;
    }
    item = entry[0];
    path.push(item);
  }
  return path.reverse();
}

function createColumnPartitionCost(
  photos: readonly PhotoAlbumPhoto[],
  spacing: number,
  padding: number,
  targetColumnWidth: number,
  targetColumnHeight: number,
): ColumnPartitionCost {
  return (splitPoint) => {
    const candidates: Array<readonly [number, number]> = [];
    const cutOffHeight = targetColumnHeight * 1.5;
    let height = targetColumnWidth / getPhotoAlbumRatio(photos[splitPoint]) + 2 * padding;

    for (let index = splitPoint + 1; index <= photos.length; index += 1) {
      candidates.push([index, (targetColumnHeight - height) ** 2]);
      if (height > cutOffHeight || index === photos.length) {
        break;
      }
      height +=
        targetColumnWidth / getPhotoAlbumRatio(photos[index]) + spacing + 2 * padding;
    }
    return candidates;
  };
}

function buildColumnsPhotoAlbumModel<TPhoto extends PhotoAlbumPhoto>(
  path: readonly number[],
  photos: readonly TPhoto[],
  spacing: number,
  padding: number,
  containerWidth: number,
  columnGaps: readonly number[],
  columnRatios: readonly number[],
): PhotoAlbumLayoutModel<TPhoto> {
  const totalRatio = columnRatios.reduce((total, ratio) => total + ratio, 0);
  return {
    layout: 'columns',
    spacing,
    padding,
    containerWidth,
    tracks: path.slice(1).map((end, columnIndex) => {
      const start = path[columnIndex];
      const adjustedGaps = columnRatios.reduce(
        (total, ratio, index) => total + (columnGaps[columnIndex] - columnGaps[index]) * ratio,
        0,
      );
      const width =
        ((containerWidth -
          (path.length - 2) * spacing -
          2 * (path.length - 1) * padding -
          adjustedGaps) *
          columnRatios[columnIndex]) /
        Math.max(totalRatio, Number.EPSILON);
      return {
        width,
        photos: photos.slice(start, end).map((photo, index) => ({
          photo,
          index: start + index,
          width,
          height: width / getPhotoAlbumRatio(photo),
        })),
      };
    }),
  };
}

function computeColumnsPhotoAlbumModel<TPhoto extends PhotoAlbumPhoto>(
  photos: readonly TPhoto[],
  spacing: number,
  padding: number,
  containerWidth: number,
  targetColumnWidth: number,
  columns: number,
): PhotoAlbumLayoutModel<TPhoto> | undefined {
  const columnGaps: number[] = [];
  const columnRatios: number[] = [];

  if (photos.length <= columns) {
    const averageRatio = photos.length
      ? photos.reduce((total, photo) => total + getPhotoAlbumRatio(photo), 0) / photos.length
      : 1;
    for (let index = 0; index < columns; index += 1) {
      columnGaps[index] = 2 * padding;
      columnRatios[index] =
        index < photos.length ? getPhotoAlbumRatio(photos[index]) : averageRatio;
    }
    return buildColumnsPhotoAlbumModel(
      Array.from({ length: columns + 1 }, (_value, index) => Math.min(index, photos.length)),
      photos,
      spacing,
      padding,
      containerWidth,
      columnGaps,
      columnRatios,
    );
  }

  const targetColumnHeight =
    (photos.reduce(
      (total, photo) => total + targetColumnWidth / getPhotoAlbumRatio(photo),
      0,
    ) +
      spacing * (photos.length - columns) +
      2 * padding * photos.length) /
    columns;
  const path = computeColumnPartition(
    createColumnPartitionCost(
      photos,
      spacing,
      padding,
      targetColumnWidth,
      targetColumnHeight,
    ),
    columns,
    photos.length,
  );
  if (!path) {
    return undefined;
  }

  path.slice(1).forEach((end, columnIndex) => {
    const start = path[columnIndex];
    const column = photos.slice(start, end);
    columnGaps[columnIndex] = spacing * (column.length - 1) + 2 * padding * column.length;
    columnRatios[columnIndex] =
      1 /
      column.reduce(
        (total, photo) => total + 1 / getPhotoAlbumRatio(photo),
        0,
      );
  });
  return buildColumnsPhotoAlbumModel(
    path,
    photos,
    spacing,
    padding,
    containerWidth,
    columnGaps,
    columnRatios,
  );
}

export function computeColumnsPhotoAlbumLayout<TPhoto extends PhotoAlbumPhoto>(
  photos: readonly TPhoto[],
  spacing: number,
  padding: number,
  containerWidth: number,
  columns: number,
): PhotoAlbumLayoutModel<TPhoto> | undefined {
  if (photos.length === 0) {
    return { layout: 'columns', spacing, padding, containerWidth, tracks: [] };
  }
  const safeColumns = Math.max(1, Math.round(columns));
  const targetColumnWidth =
    (containerWidth - spacing * (safeColumns - 1) - 2 * padding * safeColumns) / safeColumns;
  const model = computeColumnsPhotoAlbumModel(
    photos,
    spacing,
    padding,
    containerWidth,
    targetColumnWidth,
    safeColumns,
  );
  if (
    !model ||
    model.tracks.some((track) =>
      track.photos.some(({ width, height }) => width <= 0 || height <= 0),
    )
  ) {
    return safeColumns > 1
      ? computeColumnsPhotoAlbumLayout(photos, spacing, padding, containerWidth, safeColumns - 1)
      : undefined;
  }
  return model;
}

export function computeMasonryPhotoAlbumLayout<TPhoto extends PhotoAlbumPhoto>(
  photos: readonly TPhoto[],
  spacing: number,
  padding: number,
  containerWidth: number,
  columns: number,
): PhotoAlbumLayoutModel<TPhoto> | undefined {
  const safeColumns = Math.max(1, Math.min(Math.round(columns), Math.max(photos.length, 1)));
  const columnWidth =
    (containerWidth - spacing * (safeColumns - 1) - 2 * padding * safeColumns) / safeColumns;
  if (columnWidth <= 0) {
    return safeColumns > 1
      ? computeMasonryPhotoAlbumLayout(photos, spacing, padding, containerWidth, safeColumns - 1)
      : undefined;
  }

  const heights = new Array<number>(safeColumns).fill(0);
  const tracks: Array<Array<{ photo: TPhoto; index: number; width: number; height: number }>> =
    Array.from({ length: safeColumns }, () => []);

  photos.forEach((photo, index) => {
    const shortest = heights.reduce(
      (selected, height, current) => (height < heights[selected] - 1 ? current : selected),
      0,
    );
    const height = columnWidth / getPhotoAlbumRatio(photo);
    tracks[shortest].push({ photo, index, width: columnWidth, height });
    heights[shortest] += height + spacing + 2 * padding;
  });

  return {
    layout: 'masonry',
    spacing,
    padding,
    containerWidth,
    tracks: tracks.map((track) => ({ width: columnWidth, photos: track })),
  };
}
