import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"

// Each field says up front what it expects, and looks like what it takes: an 8-digit
// number is an 8-digit field. A blocked key tells the user why. Errors wait for
// submit, and each is one sentence with an example of valid input. The password
// field's eye button only switches the input's type, so password managers still work.
export default function FormFieldsSample() {
  const [number, setNumber] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [blocked, setBlocked] = useState(false)
  const [errors, setErrors] = useState<{ number?: string; email?: string; password?: string }>({})
  const submit = () =>
    setErrors({
      ...(number.length !== 8 && { number: "Enter 8 digits, for example 12345678." }),
      ...(!/^\S+@\S+\.\S+$/.test(email) && { email: "Enter an email address, for example ada@example.com." }),
      ...(password.length < 12 && { password: "Enter at least 12 characters, for example correct-horse-battery." }),
    })
  return (
    <form
      className="grid max-w-md gap-6 p-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <FieldGroup>
        <Field data-invalid={!!errors.number}>
          <FieldLabel htmlFor="chamber-number">Chamber of Commerce number</FieldLabel>
          <FieldDescription>8 digits, on your registration letter.</FieldDescription>
          <Input
            id="chamber-number"
            inputMode="numeric"
            maxLength={8}
            className="w-[12ch] font-mono tracking-widest"
            value={number}
            aria-invalid={!!errors.number}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "")
              setBlocked(digits !== event.target.value)
              setNumber(digits)
            }}
          />
          {blocked && <FieldDescription>This field takes digits only.</FieldDescription>}
          {errors.number && <FieldError>{errors.number}</FieldError>}
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="contact-email">Email</FieldLabel>
          <FieldDescription>We send the invoice here.</FieldDescription>
          <Input
            id="contact-email"
            type="email"
            value={email}
            aria-invalid={!!errors.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {errors.email && <FieldError>{errors.email}</FieldError>}
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="new-password">Password</FieldLabel>
          <FieldDescription>At least 12 characters. The eye button shows what you typed.</FieldDescription>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            value={password}
            aria-invalid={!!errors.password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {errors.password && <FieldError>{errors.password}</FieldError>}
        </Field>
      </FieldGroup>
      <Button type="submit" className="justify-self-start">
        Continue
      </Button>
    </form>
  )
}
