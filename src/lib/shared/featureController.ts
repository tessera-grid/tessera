/** State and commands a product widget can consume independently of its presentation. */
export interface FeatureController<State, Availability, Commands, Status> {
  readonly state: State
  readonly availability: Availability
  readonly commands: Commands
  readonly status: Status
}
