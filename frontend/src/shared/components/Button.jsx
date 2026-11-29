export default function Button({ variant = 'primary', className = '', children, ...props }) {
  const classes = ['btn', variant !== 'primary' && `btn--${variant}`, className]
    .filter(Boolean)
    .join(' ');
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
