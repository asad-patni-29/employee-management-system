import moment from 'moment';

export const dateFormatter = (
  dateJson: string | Date | moment.Moment | null | undefined,
  format = 'YYYY-MM-DD'
): string => {
  if (!dateJson) return '-';
  const date = new Date(dateJson as string | Date);
  return moment(date).format(format);
};

export default dateFormatter;
