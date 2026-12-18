'use client';

import { type DragEvent, memo, type ReactNode, useId, useRef, useState } from 'react';

import { CloudArrowUpFill, ExclamationCircleFill, XLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter } from '../../helpers/label.helper';
import useAnnounce from '../../hooks/useAnnounce';
import ChipGroup from '../ChipGroup';
import IconButton from '../IconButton';
import Progress from '../Progress';

import { useUi } from '../../theme/context';

import styles from './index.module.scss';

export type UploadFile = {
  id: string;
  name: string;
  /** Bayt. */
  size: number;
  /** 0-100. `undefined` → yükleme başlamadı ya da bitti. */
  progress?: number;
  /** Bu dosyaya ait hata. */
  error?: string;
  /**
   * 4.8: the picture's address (a `blob:` or `data:` URL the caller made). Given, the file is drawn
   * as a thumbnail instead of a row, so several photos are seen at once.
   */
  previewUrl?: string;
  /** 4.8: the value of the file's tag chip (one of `tags`); absent, no tag. */
  tag?: string;
};

/** 4.8: a tag a thumbnail may carry ("Ön", "Hasar"); optional, one per file. */
export type UploadTag = { value: string; label: string };

type Props = {
  files: UploadFile[];
  /** Kullanıcı dosya seçtiğinde/bıraktığında çağrılır — DOĞRULANMIŞ liste. */
  onSelect: (files: File[]) => void;
  onRemove: (id: string) => void;
  /** Alanın görünür etiketi ve erişilebilir adı. */
  label: string;
  /** Etiketin altındaki kural cümlesi ("PDF veya JPG, en fazla 5 MB"). */
  hint?: string;
  /** `<input accept>` — tarayıcının dosya seçicisini süzer. */
  accept?: string;
  isMultiple?: boolean;
  /** Bayt. */
  maxSize?: number;
  /** Kaldırma düğmelerinin erişilebilir ad öneki ("Kaldır"). */
  removeLabel: string;
  /** Sürükle-bırak alanının içine yazılan çağrı ("Dosyaları buraya bırakın"). */
  dropLabel: string;
  /** Boyut aşıldığında yazılan hata; `{name}` ve `{max}` yerine konur. */
  sizeErrorText?: string;
  isDisabled?: boolean;
  /**
   * 4.8: the tags a thumbnail may carry, as chips under it; a press picks one, a second press
   * takes it off (never required). Drawn only on files with a `previewUrl` and with `onTagChange`.
   */
  tags?: readonly UploadTag[];
  /** 4.8: a file's tag was picked (`undefined`: taken off). */
  onTagChange?: (id: string, tag: string | undefined) => void;
  /** 4.8: the name of a thumbnail's chip group ("Etiket"); the file's name is added to it. */
  tagLabel?: string;
  /** Alanın tamamına ait hata (sunucu reddi). */
  error?: string;
  children?: ReactNode;
  className?: string;
  testId?: string;
};

/** İkili önek — dosya boyutu KB/MB olarak okunur. */
const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * BYTES_PER_KB;

/** Baytı okunur biçime çevirir. */
const formatSize = (bytes: number): string => {
  if (bytes < BYTES_PER_KB) return `${bytes} B`;
  if (bytes < BYTES_PER_MB) return `${Math.round(bytes / BYTES_PER_KB)} KB`;
  return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
};

/** Dosya yükleme — sürükle-bırak ve düğme. */
const FileUpload = ({
  files,
  onSelect,
  onRemove,
  label,
  hint,
  accept,
  isMultiple,
  maxSize,
  removeLabel,
  dropLabel,
  sizeErrorText,
  isDisabled,
  tags,
  onTagChange,
  tagLabel,
  error,
  children,
  className,
  testId,
}: Props) => {
  const inputId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { labels } = useUi();
  const announce = useAnnounce();

  const [isDragging, setIsDragging] = useState(false);
  const thumbnails = files.filter(file => file.previewUrl !== undefined);
  const rows = files.filter(file => file.previewUrl === undefined);
  const [rejected, setRejected] = useState<string[]>([]);

  const handleFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;

    const incoming = [...list];
    const tooLarge = maxSize === undefined ? [] : incoming.filter(file => file.size > maxSize);
    const accepted = incoming.filter(file => !tooLarge.includes(file));

    /*
     * ⚠ METIN SABIT DEGIL. Bir donem varsayilan bir Turkce sablon (`'{name} çok büyük (en fazla
     * {max}).'`) prop varsayilaniydi ve kutuphanenin…
     */
    const messages = tooLarge.map(file =>
      sizeErrorText === undefined
        ? resolveFormatter(
            'FileUpload.tooLarge',
            labels?.fileUpload?.tooLarge,
            file.name,
            formatSize(maxSize ?? 0),
          )
        : sizeErrorText.replace('{name}', file.name).replace('{max}', formatSize(maxSize ?? 0)),
    );
    setRejected(messages);

    if (accepted.length > 0) {
      onSelect(accepted);
      announce(resolveFormatter('FileUpload.added', labels?.fileUpload?.added, accepted.length));
    }

    /*
     * Reddedilen dosya ekranda YAZIYOR ama duyurulmali da: gormeyen kullanici icin sessizce dusen
     * bir dosya hic secilmemis demekti.
     */
    if (messages.length > 0) announce(messages.join(' '), 'assertive');
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isDisabled) return;
    handleFiles(event.dataTransfer.files);
  };

  return (
    <div className={cx(styles.upload, className)} data-testid={testId}>
      {/*
        Sürükle-bırak alanı bir `<label>`: tıklama ve klavye YEREL girdiye
        yönleniyor. `onClick` ile `input.click()` çağırmak da çalışırdı ama
        ekran okuyucu alanı bir düğme olarak duyurmuyordu.
      */}
      <label
        htmlFor={inputId}
        className={cx(
          styles.upload__drop,
          isDragging && styles['upload__drop--dragging'],
          isDisabled && styles['upload__drop--disabled'],
          error && styles['upload__drop--invalid'],
        )}
        onDragOver={event => {
          event.preventDefault();
          if (!isDisabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        // 3.26: it opens the operating system's file picker: the design standard's "button
        // without effect" check (`@handijitcom/qa`) skips it.
        data-qa-native=""
      >
        <CloudArrowUpFill aria-hidden className={styles.upload__icon} />

        <span className={styles.upload__label}>{label}</span>
        <span className={styles.upload__drag}>{dropLabel}</span>
        {hint && (
          <span id={hintId} className={styles.upload__hint}>
            {hint}
          </span>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          data-qa-native=""
          className={styles.upload__input}
          accept={accept}
          multiple={isMultiple}
          disabled={isDisabled}
          aria-describedby={hint ? hintId : undefined}
          aria-invalid={error ? true : undefined}
          onChange={event => {
            handleFiles(event.target.files);
            /*
             * Deger SIFIRLANIR: ayni dosya ikinci kez secildiginde `change` olayi hic dusmuyor ve
             * kullanici "hicbir sey olmadi" saniyordu.
             */
            event.target.value = '';
          }}
        />
      </label>

      {error && (
        <p className={styles.upload__error} role="alert">
          <ExclamationCircleFill aria-hidden />
          {error}
        </p>
      )}

      {rejected.map(message => (
        <p key={message} className={styles.upload__error} role="alert">
          <ExclamationCircleFill aria-hidden />
          {message}
        </p>
      ))}

      {thumbnails.length > 0 && (
        <ul className={styles.upload__thumbs}>
          {thumbnails.map(file => (
            <li
              key={file.id}
              className={cx(styles.upload__thumb, file.error && styles['upload__thumb--error'])}
            >
              <span className={styles.upload__picture}>
                <img src={file.previewUrl} alt={file.name} className={styles.upload__image} />
                <IconButton
                  icon={<XLg aria-hidden />}
                  label={`${file.name} — ${removeLabel}`}
                  variant="secondary"
                  size="sm"
                  className={styles.upload__thumbRemove}
                  onClick={() => onRemove(file.id)}
                  disabled={isDisabled}
                />
              </span>
              {file.error && <span className={styles.upload__fileMeta}>{file.error}</span>}
              {tags && tags.length > 0 && onTagChange && (
                <ChipGroup
                  options={tags.map(tag => ({ value: tag.value, label: tag.label }))}
                  label={tagLabel ? `${file.name} — ${tagLabel}` : file.name}
                  size="sm"
                  value={file.tag ?? null}
                  onChange={value => onTagChange(file.id, value ?? undefined)}
                  isDisabled={isDisabled}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {rows.length > 0 && (
        <ul className={styles.upload__list}>
          {rows.map(file => (
            <li
              key={file.id}
              className={cx(styles.upload__file, file.error && styles['upload__file--error'])}
            >
              <span className={styles.upload__fileText}>
                <span className={styles.upload__fileName} title={file.name}>
                  {file.name}
                </span>
                <span className={styles.upload__fileMeta}>
                  {file.error ?? formatSize(file.size)}
                </span>
              </span>

              {file.progress !== undefined && (
                <Progress
                  value={file.progress}
                  label={resolveFormatter(
                    'FileUpload.uploading',
                    labels?.fileUpload?.uploading,
                    file.name,
                  )}
                  size="sm"
                  className={styles.upload__progress}
                />
              )}

              <IconButton
                icon={<XLg aria-hidden />}
                /*
                 * Ad dosya adini ICERIR: bir listede on bes dugme "Kaldir" diye okunuyor ve hangisi
                 * oldugu belli olmuyordu.
                 */
                label={`${file.name} — ${removeLabel}`}
                variant="ghost"
                size="sm"
                onClick={() => onRemove(file.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {children}
    </div>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(FileUpload, 'FileUpload'),
) as typeof FileUpload;
