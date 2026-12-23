import { Link } from "react-router";
import { PageHeader } from "../components/Layout";

const CONTACT = "hardikparmar7001@gmail.com";
const UPDATED = "23 December 2026";

function Doc({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} back />
      <article className="space-y-4 px-5 py-6 leading-relaxed [&_h2]:pt-3 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc">
        <p className="text-sm text-muted">Last updated {UPDATED}</p>
        {children}
      </article>
    </>
  );
}

const Mail = () => (
  <a href={`mailto:${CONTACT}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
    {CONTACT}
  </a>
);

export function Privacy() {
  return (
    <Doc title="Privacy policy">
      <p>
        LinkSphere is a small social app built as a portfolio project by Hardik Parmar. This page explains what it stores about
        you and why.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>Your name, email address and username.</li>
        <li>Your password, only as a one-way hash, if you sign up with email. We never see or store the password itself.</li>
        <li>
          If you sign in with Google: your Google account ID, name, email address and profile photo, as Google shares them
          when you agree on Google&apos;s screen. We don&apos;t get access to your Gmail, contacts, Drive or anything else.
        </li>
        <li>What you add: your bio, profile photo, posts, photos, comments, likes and who you follow.</li>
        <li>Notifications about activity on your posts and profile.</li>
      </ul>

      <h2>What is public</h2>
      <p>
        Your name, username, photo, bio, posts, comments, likes and follower lists can be seen by anyone, including people
        who aren&apos;t signed in. Your email address is never shown to other people.
      </p>

      <h2>Cookies</h2>
      <p>
        We use one cookie to keep you signed in. It can&apos;t be read by scripts on the page, and it&apos;s removed when you sign
        out. We don&apos;t use advertising or tracking cookies, and we don&apos;t run analytics on you.
      </p>

      <h2>Where it&apos;s kept</h2>
      <p>
        The app runs on Vercel. Account data, posts and comments are stored in MongoDB Atlas. Photos are stored on
        Cloudinary. These services only store the data for us.
      </p>

      <h2>What we don&apos;t do</h2>
      <p>We don&apos;t sell your data, share it with advertisers, or use it for anything except running LinkSphere.</p>

      <h2>Deleting your data</h2>
      <p>
        You can delete your own posts and comments at any time. To delete your whole account and everything in it, email{" "}
        <Mail /> from the address you signed up with, and we&apos;ll remove it.
      </p>

      <h2>Questions</h2>
      <p>
        Email <Mail />. See also the <Link to="/terms" className="font-medium text-brand-600 hover:underline dark:text-brand-400">terms of service</Link>.
      </p>
    </Doc>
  );
}

export function Terms() {
  return (
    <Doc title="Terms of service">
      <p>
        LinkSphere is a free portfolio project by Hardik Parmar. By using it you agree to these terms. If you don&apos;t agree,
        please don&apos;t use the app.
      </p>

      <h2>Your account</h2>
      <p>Keep your password to yourself. You&apos;re responsible for what is posted from your account.</p>

      <h2>What you post</h2>
      <p>
        You keep ownership of what you post. By posting, you let LinkSphere store it and show it to other people in the app.
        Anything you post is public.
      </p>

      <h2>Be decent</h2>
      <ul>
        <li>No harassment, hate, threats or spam.</li>
        <li>No illegal content, and nothing you don&apos;t have the right to share.</li>
        <li>No attempts to break, overload or get around the security of the app.</li>
      </ul>
      <p>We may remove content or accounts that break these rules.</p>

      <h2>No guarantees</h2>
      <p>
        LinkSphere is a demo project and is provided as it is. It may change, go offline, or lose data, and it shouldn&apos;t be
        used for anything important. We aren&apos;t liable for losses that come from using it.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The date at the top shows the latest version.</p>

      <h2>Contact</h2>
      <p>
        Email <Mail />. See also the <Link to="/privacy" className="font-medium text-brand-600 hover:underline dark:text-brand-400">privacy policy</Link>.
      </p>
    </Doc>
  );
}
